import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('user-stats')
  @UseGuards(JwtAuthGuard)
  async getUserStats(@Request() req: any) {
    return this.analyticsService.getUserStats(req.user.id);
  }

  @Get('reputation-history')
  @UseGuards(JwtAuthGuard)
  async getReputationHistory(@Request() req: any) {
    return this.analyticsService.getReputationHistory(req.user.id);
  }

  @Get('recent-activity')
  @UseGuards(JwtAuthGuard)
  async getRecentActivity(@Request() req: any) {
    return this.analyticsService.getRecentActivity(req.user.id);
  }
}
