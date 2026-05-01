import { Controller, Post, Body, UseGuards, Request, Headers, Req, Get } from '@nestjs/common';
import { StripeService } from './stripe.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('stripe')
export class StripeController {
  constructor(private readonly stripeService: StripeService) {}

  @UseGuards(JwtAuthGuard)
  @Post('checkout-session')
  createCheckoutSession(@Request() req: any, @Body() body: { priceId: string }) {
    return this.stripeService.createCheckoutSession(req.user.id, body.priceId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('portal-session')
  createPortalSession(@Request() req: any) {
    return this.stripeService.createPortalSession(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('invoices')
  getInvoices(@Request() req: any) {
    return this.stripeService.getInvoices(req.user.id);
  }

  @Post('webhook')
  async handleWebhook(
    @Headers('stripe-signature') signature: string,
    @Req() req: any,
  ) {
    if (!signature) {
      throw new Error('Missing stripe-signature header');
    }
    // We need the raw body for Stripe webhook verification
    // NestJS needs to be configured to provide raw body
    return this.stripeService.handleWebhook(signature, req.rawBody as Buffer);
  }
}
