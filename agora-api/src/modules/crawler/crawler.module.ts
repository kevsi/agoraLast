import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { CrawlerService } from './crawler.service';
import { CrawlerController } from './crawler.controller';
import { SocketGateway } from '../../socket/socket.gateway';
import { RssParserService } from './services/rss-parser.service';
import { PuppeteerScraperService } from './services/puppeteer-scraper.service';
import { ContentValidatorService } from './services/content-validator.service';
import { ZoneMapperService } from './services/zone-mapper.service';
import { YtdlpService } from './services/ytdlp.service';

@Module({
  imports: [ScheduleModule.forRoot()],
  controllers: [CrawlerController],
  providers: [
    CrawlerService,
    SocketGateway,
    RssParserService,
    PuppeteerScraperService,
    ContentValidatorService,
    ZoneMapperService,
    YtdlpService,
  ],
  exports: [
    CrawlerService,
    RssParserService,
    PuppeteerScraperService,
    ContentValidatorService,
    ZoneMapperService,
    YtdlpService,
  ],
})
export class CrawlerModule {}
