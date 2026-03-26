import { Controller, Get, UseGuards, Request, Param } from '@nestjs/common';
import { BadgesService } from './badges.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';

@Controller('badges')
export class BadgesController {
  constructor(private readonly badgesService: BadgesService) {}

  @Get()
  async getAll() {
    return this.badgesService.getAll();
  }

  @Get('user/:userId')
  @UseGuards(JwtAuthGuard)
  async getUserBadges(@Param('userId') userId: string, @Request() req: any) {
    // Only allow users to get their own badges
    if (req.user.id !== parseInt(userId)) {
      return [];
    }
    return this.badgesService.getUserBadges(parseInt(userId));
  }
}
