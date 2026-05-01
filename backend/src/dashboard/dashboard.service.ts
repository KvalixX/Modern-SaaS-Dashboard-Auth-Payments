import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StripeService } from '../stripe/stripe.service';
import { ActivityService } from '../activity/activity.service';

@Injectable()
export class DashboardService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly stripe: StripeService,
    private readonly activity: ActivityService,
  ) {}

  async getStats() {
    const userCount = await this.prisma.user.count();
    const proUserCount = await this.prisma.user.count({ where: { plan: 'PRO' } });
    const revenue = await this.stripe.getRevenueStats();

    return {
      userCount,
      proUserCount,
      revenue: revenue.totalRevenue,
      currency: revenue.currency,
      // Mock data for the chart that "looks" real
      chartData: [
        { name: '2024', data: [1.2, 2.7, 1.0, 3.6, 2.1, 2.7, 2.2, 1.3, 2.5] },
        { name: '2023', data: [-2.8, -1.1, -2.5, -1.5, -2.3, -1.9, -1.0, -2.1, -1.3] },
      ],
    };
  }

  async getUserDashboard(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        _count: {
          select: { projects: true },
        },
      },
    });

    const recentActivity = await this.activity.getRecent(userId, 5);
    const revenue = await this.stripe.getRevenueStats();

    return {
      plan: user?.plan,
      projectCount: user?._count.projects || 0,
      projectLimit: user?.plan === 'FREE' ? 3 : Infinity,
      recentActivity,
      revenue: revenue.totalRevenue,
    };
  }
}
