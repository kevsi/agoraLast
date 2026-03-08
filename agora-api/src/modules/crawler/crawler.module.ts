import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { CrawlerService } from './crawler.service';
import { CrawlerController } from './crawler.controller';
import { SocketGateway } from '../../socket/socket.gateway';

@Module({
  imports: [ScheduleModule.forRoot()],
  controllers: [CrawlerController],
  providers: [CrawlerService, SocketGateway],
  exports: [CrawlerService],
})
export class CrawlerModule {}
