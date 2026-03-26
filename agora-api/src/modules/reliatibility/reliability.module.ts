import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { ReliabilityController } from './reliability.controller';
import { ReliabilityService } from './reliability.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [PassportModule, AuthModule],
  controllers: [ReliabilityController],
  providers: [ReliabilityService],
  exports: [ReliabilityService],
})
export class ReliabilityModule {}
