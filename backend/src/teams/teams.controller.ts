import { Controller, Get, Post, Body, Delete, Param, UseGuards, Request } from '@nestjs/common';
import { TeamsService } from './teams.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('teams')
@UseGuards(JwtAuthGuard)
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  @Get()
  getMyTeam(@Request() req: any) {
    return this.teamsService.getMyTeam(req.user.id);
  }

  @Post('invite')
  inviteMember(@Request() req: any, @Body() body: { email: string }) {
    return this.teamsService.inviteMember(req.user.id, body.email);
  }

  @Delete('members/:id')
  removeMember(@Request() req: any, @Param('id') memberId: string) {
    return this.teamsService.removeMember(req.user.id, memberId);
  }
}
