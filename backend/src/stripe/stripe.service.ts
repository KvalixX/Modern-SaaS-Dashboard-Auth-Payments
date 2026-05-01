import { Injectable, RawBodyRequest, InternalServerErrorException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { PrismaService } from '../prisma/prisma.service';
import { ActivityService } from '../activity/activity.service';

@Injectable()
export class StripeService {
  private stripe: any;

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
    private readonly activityService: ActivityService,
  ) {
    const apiKey = this.configService.get<string>('STRIPE_SECRET_KEY');
    if (!apiKey || apiKey === 'sk_test_...') {
      console.warn('WARNING: STRIPE_SECRET_KEY is not configured or is using a placeholder. Stripe functionality will fail.');
    }
    this.stripe = new Stripe(apiKey || '', {
      apiVersion: '2023-10-16' as any,
    });
  }

  async createCustomer(userId: string, email: string) {
    const customer = await this.stripe.customers.create({
      email,
      metadata: {
        userId,
      },
    });

    await this.prisma.user.update({
      where: { id: userId },
      data: { stripeCustomerId: customer.id },
    });

    return customer;
  }

  async createCheckoutSession(userId: string, priceId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error('User not found');

    const apiKey = this.configService.get<string>('STRIPE_SECRET_KEY');
    if (!apiKey || apiKey === 'sk_test_...') {
      throw new BadRequestException('Stripe API Key is not configured. Please set a valid STRIPE_SECRET_KEY in backend/.env');
    }
    
    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await this.createCustomer(userId, user.email);
      customerId = customer.id;
    }

    try {
      const session = await this.stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        customer: customerId,
        line_items: [
          {
            price: priceId,
            quantity: 1,
          },
        ],
        mode: 'subscription',
        success_url: `${this.configService.get('FRONTEND_URL')}/billing?success=true`,
        cancel_url: `${this.configService.get('FRONTEND_URL')}/billing?canceled=true`,
        metadata: {
          userId,
        },
      });

      return { url: session.url };
    } catch (error: any) {
      console.error('Stripe Error:', error.message);
      throw new InternalServerErrorException(`Failed to create checkout session: ${error.message}`);
    }
  }

  async createPortalSession(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new BadRequestException('User not found');

    const apiKey = this.configService.get<string>('STRIPE_SECRET_KEY');
    if (!apiKey || apiKey === 'sk_test_...') {
      throw new BadRequestException('Stripe API Key is not configured. Please set a valid STRIPE_SECRET_KEY in backend/.env');
    }
    
    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await this.createCustomer(userId, user.email);
      customerId = customer.id;
    }

    try {
      const session = await this.stripe.billingPortal.sessions.create({
        customer: customerId,
        return_url: `${this.configService.get('FRONTEND_URL')}/billing`,
      });

      return { url: session.url };
    } catch (error: any) {
      console.error('Stripe Portal Error:', error.message);
      throw new InternalServerErrorException(`Failed to create portal session: ${error.message}`);
    }
  }

  async handleWebhook(signature: string, payload: Buffer) {
    let event: any;

    try {
      event = this.stripe.webhooks.constructEvent(
        payload,
        signature,
        this.configService.get<string>('STRIPE_WEBHOOK_SECRET') || '',
      );
    } catch (err: any) {
      throw new Error(`Webhook Error: ${err.message}`);
    }

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as any;
        break;
      }
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as any;
        await this.prisma.subscription.upsert({
          where: { stripeSubscriptionId: subscription.id },
          create: {
            stripeSubscriptionId: subscription.id,
            userId: subscription.metadata.userId || (await this.getUserIdByCustomerId(subscription.customer as string)),
            status: subscription.status,
            currentPeriodEnd: new Date(subscription.current_period_end * 1000),
          },
          update: {
            status: subscription.status,
            currentPeriodEnd: new Date(subscription.current_period_end * 1000),
          },
        });
        
        await this.updateUserPlanBasedOnSubscription(subscription);
        
        await this.activityService.log(
          subscription.metadata.userId || (await this.getUserIdByCustomerId(subscription.customer as string)),
          'SUBSCRIPTION_UPDATED',
          `Subscription status: ${subscription.status}`,
        );
        break;
      }
      case 'checkout.session.completed': {
        const session = event.data.object as any;
        await this.activityService.log(
          session.metadata.userId,
          'PAYMENT_SUCCESS',
          `Payment received for amount: $${(session.amount_total / 100).toFixed(2)}`,
        );
        break;
      }
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as any;
        await this.prisma.subscription.update({
          where: { stripeSubscriptionId: subscription.id },
          data: { status: subscription.status },
        });
        
        const userId = await this.getUserIdByCustomerId(subscription.customer as string);
        if (userId) {
          await this.prisma.user.update({
            where: { id: userId },
            data: { plan: 'FREE' },
          });
        }
        break;
      }
    }

    return { received: true };
  }

  async getInvoices(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.stripeCustomerId) return [];

    try {
      const invoices = await this.stripe.invoices.list({
        customer: user.stripeCustomerId,
        limit: 10,
      });

      return invoices.data.map((inv: any) => ({
        id: inv.number || inv.id,
        date: new Date(inv.created * 1000).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        description: inv.lines.data[0]?.description || 'Subscription',
        amount: `$${(inv.total / 100).toFixed(2)}`,
        status: inv.status === 'paid' ? 'Paid' : inv.status === 'open' ? 'Pending' : 'Failed',
      }));
    } catch (error) {
      console.error('Error fetching invoices:', error);
      return [];
    }
  }

  async getRevenueStats() {
    try {
      // In a real app, you might fetch this from your DB or aggregate Stripe charges
      // For this demo, we'll fetch the last 100 charges and sum them
      const charges = await this.stripe.charges.list({ limit: 100 });
      const totalRevenue = charges.data.reduce((acc: number, charge: any) => acc + (charge.amount_captured || 0), 0);
      
      return {
        totalRevenue: (totalRevenue / 100).toFixed(2),
        currency: 'USD',
      };
    } catch (error) {
      console.error('Error fetching revenue stats:', error);
      return { totalRevenue: '0.00', currency: 'USD' };
    }
  }

  private async getUserIdByCustomerId(customerId: string): Promise<string> {
    const user = await this.prisma.user.findUnique({ where: { stripeCustomerId: customerId } });
    return user?.id || '';
  }

  private async updateUserPlanBasedOnSubscription(subscription: any) {
    const userId = await this.getUserIdByCustomerId(subscription.customer as string);
    if (!userId) return;

    let plan = 'FREE';
    if (subscription.status === 'active' || subscription.status === 'trialing') {
        plan = 'PRO';
    }
    
    await this.prisma.user.update({
      where: { id: userId },
      data: { plan: plan as any },
    });
  }

  async syncStripePlan(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.stripeCustomerId) return;

    try {
      const subscriptions = await this.stripe.subscriptions.list({
        customer: user.stripeCustomerId,
        status: 'all',
        limit: 1,
      });

      if (subscriptions.data.length > 0) {
        await this.updateUserPlanBasedOnSubscription(subscriptions.data[0]);
      } else {
        // No subscription found on Stripe, ensure user is FREE
        await this.prisma.user.update({
          where: { id: userId },
          data: { plan: 'FREE' },
        });
      }
    } catch (error) {
      console.error('Error syncing Stripe plan:', error);
    }
  }
}
