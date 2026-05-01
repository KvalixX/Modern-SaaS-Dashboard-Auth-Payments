import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ActivityService {
  constructor(private readonly prisma: PrismaService) {}

  async log(userId: string, action: string, description?: string) {
    return this.prisma.activityLog.create({
      data: {
        userId,
        action,
        description,
      },
    });
  }

  async getRecent(userId: string, limit = 5) {
    return this.prisma.activityLog.findMany({
      where: { userId },
      take: limit,
      orderBy: { createdAt: 'desc' },
    });
  }
}
