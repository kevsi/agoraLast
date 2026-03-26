import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { WritingAssistantService } from './writing-assistant.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { Throttle } from '@nestjs/throttler';

@Controller('writing-assistant')
@UseGuards(JwtAuthGuard)
export class WritingAssistantController {
  constructor(
    private readonly writingAssistantService: WritingAssistantService,
  ) {}

  @Post('improve')
  @Throttle({ default: { limit: 10, ttl: 60 } }) // 10 requests per minute
  async improveText(@Body() body: { text: string; instruction: string }) {
    const result = await this.writingAssistantService.improveText(
      body.text,
      body.instruction,
    );
    return { result };
  }

  @Post('outline')
  @Throttle({ default: { limit: 5, ttl: 60 } }) // 5 requests per minute
  async generateOutline(@Body() body: { title: string; zone: string }) {
    const result = await this.writingAssistantService.generateOutline(
      body.title,
      body.zone,
    );
    return { outline: result };
  }

  @Post('suggest-titles')
  @Throttle({ default: { limit: 5, ttl: 60 } }) // 5 requests per minute
  async suggestTitles(@Body() body: { content: string; zone: string }) {
    const result = await this.writingAssistantService.suggestTitle(
      body.content,
      body.zone,
    );
    return { titles: result };
  }
}
