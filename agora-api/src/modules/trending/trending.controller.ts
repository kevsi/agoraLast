import { Controller, Get, Query } from '@nestjs/common';
import { Public } from '../../shared/decorators/public.decorator';
import { TrendingService } from './trending.service';

@Controller('trending')
export class TrendingController {
  constructor(private readonly trendingService: TrendingService) {}

  @Get('articles')
  @Public()
  async getTrendingArticles(@Query('limit') limit?: string) {
    return this.trendingService.getTrendingArticles(
      limit ? parseInt(limit, 10) : 10,
    );
  }

  @Get('debates')
  @Public()
  async getTrendingDebates(@Query('limit') limit?: string) {
    return this.trendingService.getTrendingDebates(
      limit ? parseInt(limit, 10) : 10,
    );
  }

  @Get('featured')
  @Public()
  async getFeatured() {
    return this.trendingService.getFeatured();
  }
}
