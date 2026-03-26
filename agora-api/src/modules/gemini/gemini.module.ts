import { Module } from '@nestjs/common';
import { GeminiService } from './gemini.service';
import { ModerationService } from './moderation.service';
import { SummaryService } from './summary.service';
import { FactCheckService } from './factcheck.service';
import { RecommendationService } from './recommendation.service';
import { WritingAssistantService } from './writing-assistant.service';
import { WritingAssistantController } from './writing-assistant.controller';

@Module({
  providers: [
    GeminiService,
    ModerationService,
    SummaryService,
    FactCheckService,
    RecommendationService,
    WritingAssistantService,
  ],
  exports: [
    GeminiService,
    ModerationService,
    SummaryService,
    FactCheckService,
    RecommendationService,
    WritingAssistantService,
  ],
  controllers: [WritingAssistantController],
})
export class GeminiModule {}
