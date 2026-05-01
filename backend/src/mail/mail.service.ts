import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MailService {
  constructor(
    private readonly mailerService: MailerService,
    private readonly configService: ConfigService,
  ) {}

  async sendVerificationEmail(email: string, token: string) {
    const baseUrl = this.configService.get('FRONTEND_URL') || 'http://localhost:3000';
    const url = `${baseUrl}/auth/verify-email?token=${token}`;

    await this.mailerService.sendMail({
      from: this.configService.get('MAIL_FROM') || 'onboarding@resend.dev',
      to: email.toLowerCase(),
      subject: 'Verify your Kvalix account',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e1e1e1; border-radius: 10px;">
          <h2 style="color: #5d87ff;">Welcome to Kvalix!</h2>
          <p>Please click the button below to verify your email address and get started:</p>
          <a href="${url}" style="display: inline-block; padding: 12px 24px; background-color: #5d87ff; color: white; text-decoration: none; border-radius: 6px; font-weight: bold; margin: 20px 0;">Verify Email Address</a>
          <p style="color: #666; font-size: 12px;">If you did not create an account, you can safely ignore this email.</p>
        </div>
      `,
    });
  }

  async sendPasswordResetEmail(email: string, token: string) {
    const baseUrl = this.configService.get('FRONTEND_URL') || 'http://localhost:3000';
    const url = `${baseUrl}/auth/reset-password?token=${token}`;

    await this.mailerService.sendMail({
      from: this.configService.get('MAIL_FROM') || 'onboarding@resend.dev',
      to: email.toLowerCase(),
      subject: 'Reset your Kvalix password',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e1e1e1; border-radius: 10px;">
          <h2 style="color: #5d87ff;">Password Reset Request</h2>
          <p>You requested a password reset. Click the button below to set a new password:</p>
          <a href="${url}" style="display: inline-block; padding: 12px 24px; background-color: #5d87ff; color: white; text-decoration: none; border-radius: 6px; font-weight: bold; margin: 20px 0;">Reset Password</a>
          <p style="color: #666; font-size: 12px;">The link will expire in 1 hour. If you did not request this, please ignore this email.</p>
        </div>
      `,
    });
  }

  async sendTeamInviteEmail(email: string, inviterName: string, token: string) {
    const baseUrl = this.configService.get('FRONTEND_URL') || 'http://localhost:3000';
    const url = `${baseUrl}/auth/register?invitation=${token}`;

    await this.mailerService.sendMail({
      from: this.configService.get('MAIL_FROM') || 'onboarding@resend.dev',
      to: email.toLowerCase(),
      subject: `You have been invited to join ${inviterName}'s team`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e1e1e1; border-radius: 10px;">
          <h2 style="color: #5d87ff;">Join the Team on Kvalix!</h2>
          <p><strong>${inviterName}</strong> has invited you to collaborate on Kvalix.</p>
          <p>Click the button below to create your account and join the team:</p>
          <a href="${url}" style="display: inline-block; padding: 12px 24px; background-color: #5d87ff; color: white; text-decoration: none; border-radius: 6px; font-weight: bold; margin: 20px 0;">Join Team</a>
          <p style="color: #666; font-size: 12px;">This invitation will expire in 48 hours.</p>
        </div>
      `,
    });
  }
}
