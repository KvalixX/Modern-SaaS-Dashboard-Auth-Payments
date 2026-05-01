import { Controller, Get, Post, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  findAll(@Request() req: any) {
    return this.projectsService.findAll(req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: any) {
    return this.projectsService.findOne(id, req.user.id);
  }

  @Post()
  create(@Request() req: any, @Body() data: { name: string; description?: string }) {
    return this.projectsService.create(req.user.id, data);
  }

  @Delete(':id')
  delete(@Param('id') id: string, @Request() req: any) {
    return this.projectsService.delete(id, req.user.id);
  }
}
