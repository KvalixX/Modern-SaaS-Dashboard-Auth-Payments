import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import * as crypto from 'crypto';

@Injectable()
export class TeamsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,
  ) {}

  async getMyTeam(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        team: {
          include: {
            members: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
                avatarUrl: true,
                createdAt: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.teamId) {
      // Create a default team for the user if they don't have one
      const newTeam = await this.prisma.team.create({
        data: {
          name: `${user.name || 'My'}'s Team`,
          ownerId: userId,
          members: {
            connect: { id: userId },
          },
        },
        include: {
          members: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
              avatarUrl: true,
              createdAt: true,
            },
          },
        },
      });
      return newTeam;
    }

    return user.team;
  }

  async inviteMember(userId: string, email: string) {
    const inviter = await this.prisma.user.findUnique({ 
      where: { id: userId },
      include: { ownedTeam: true }
    });

    if (!inviter) {
      throw new NotFoundException('Inviter not found');
    }

    let teamId = inviter.teamId;
    if (!teamId) {
      const team = await this.getMyTeam(userId);
      if (!team) throw new NotFoundException('Team could not be created or found');
      teamId = team.id;
    }

    // Check if user already exists
    const invitedUser = await this.prisma.user.findUnique({ where: { email } });
    
    if (invitedUser) {
      // If user exists, add them to the team directly
      await this.prisma.user.update({
        where: { id: invitedUser.id },
        data: { teamId },
      });
      return { message: 'Member added successfully' };
    }

    // If user doesn't exist, create a pending invitation
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 48); // 48 hour expiry

    await this.prisma.teamInvitation.create({
      data: {
        email,
        teamId,
        inviterId: userId,
        token,
        expiresAt,
      },
    });

    // Send real invitation email
    await this.mailService.sendTeamInviteEmail(email, inviter.name || 'A teammate', token);

    return { message: 'Invitation sent successfully to ' + email };
  }

  async removeMember(ownerId: string, memberId: string) {
    const team = await this.prisma.team.findFirst({
      where: { ownerId },
    });

    if (!team) {
      throw new ForbiddenException('Only the team owner can remove members');
    }

    if (ownerId === memberId) {
      throw new ForbiddenException('You cannot remove yourself from your own team');
    }

    await this.prisma.user.update({
      where: { id: memberId },
      data: { teamId: null },
    });

    return { message: 'Member removed successfully' };
  }
}
