import { Controller, Get, UseGuards } from '@nestjs/common';
import { CrawlerService } from './crawler.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { AdminGuard } from '../../shared/guards/admin.guard';

@Controller('crawler')
@UseGuards(JwtAuthGuard, AdminGuard)
export class CrawlerController {
  constructor(private readonly crawlerService: CrawlerService) {}

  /**
   * Route pour déclencher le crawler manuellement
   * Accessible uniquement aux admins authentifiés
   * GET /crawler/run
   */
  @Get('run')
  async runCrawler() {
    await this.crawlerService.triggerAll();
    return { message: 'Crawler déclenché manuellement' };
  }
}
