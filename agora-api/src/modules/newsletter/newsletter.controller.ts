import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { Public } from '../../shared/decorators/public.decorator';
import { SubscribeNewsletterDto } from './dto/subscribe-newsletter.dto';
import { NewsletterService, SubscribeResult } from './newsletter.service';

@Controller('newsletter')
export class NewsletterController {
  constructor(private readonly newsletterService: NewsletterService) {}

  /** Inscription publique à la newsletter (formulaire du footer). */
  @Public()
  @Post()
  @HttpCode(201)
  subscribe(@Body() dto: SubscribeNewsletterDto): Promise<SubscribeResult> {
    return this.newsletterService.subscribe(dto.email);
  }
}
