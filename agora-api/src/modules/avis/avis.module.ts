import { Module } from '@nestjs/common';
import { AvisController } from './avis.controller';
import { AvisService } from './avis.service';
import { SocketGateway } from '../../socket/socket.gateway';

@Module({
  controllers: [AvisController],
  providers: [AvisService, SocketGateway],
  exports: [AvisService],
})
export class AvisModule {}
