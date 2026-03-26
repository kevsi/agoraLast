import { Module } from '@nestjs/common';
import { ArticlesController } from './articles.controller';
import { ArticlesService } from './articles.service';
import { UploadModule } from '../upload/upload.module';
import { AvisModule } from '../avis/avis.module';
import { GeminiModule } from '../gemini/gemini.module';

@Module({
  imports: [UploadModule, AvisModule, GeminiModule],
  controllers: [ArticlesController],
  providers: [ArticlesService],
  exports: [ArticlesService],
})
export class ArticlesModule {}
