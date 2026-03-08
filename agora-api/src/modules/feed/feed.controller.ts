import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { FeedService } from './feed.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { Public } from '../../shared/decorators/public.decorator';

@Controller('feed')
export class FeedController {
  constructor(private readonly feedService: FeedService) {}

  @Get('discover')
  @Public()
  async getDiscoverFeed(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 20;
    return this.feedService.getDiscoverFeed(limitNum, pageNum);
  }

  @Get('personalized')
  @UseGuards(JwtAuthGuard)
  async getPersonalizedFeed(
    @Request() req: any,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const userId = req.user.id;
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 20;
    return this.feedService.getPersonalizedFeed(userId, limitNum, pageNum);
  }
}
