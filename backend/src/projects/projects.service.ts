import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ActivityService } from '../activity/activity.service';

@Injectable()
export class ProjectsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly activityService: ActivityService,
  ) {}

  async findAll(userId: string) {
    return this.prisma.project.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    const project = await this.prisma.project.findUnique({
      where: { id },
    });

    if (!project || project.userId !== userId) {
      throw new NotFoundException('Project not found');
    }

    return project;
  }

  async create(userId: string, data: { name: string; description?: string }) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { _count: { select: { projects: true } } },
    });

    if (!user) throw new NotFoundException('User not found');

    // Plan Gatekeeping
    const projectCount = user._count.projects;
    if (user.plan === 'FREE' && projectCount >= 3) {
      throw new ForbiddenException(
        'Usage limit reached. FREE plan users can only create 3 projects. Please upgrade to PRO for unlimited projects.',
      );
    }

    const project = await this.prisma.project.create({
      data: {
        ...data,
        userId,
      },
    });

    await this.activityService.log(
      userId,
      'PROJECT_CREATED',
      `Project "${data.name}" was created.`,
    );

    return project;
  }

  async delete(id: string, userId: string) {
    await this.findOne(id, userId); // Ensure it exists and belongs to user
    return this.prisma.project.delete({
      where: { id },
    });
  }
}
