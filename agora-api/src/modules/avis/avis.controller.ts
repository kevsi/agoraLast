import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { AvisService } from './avis.service';
import { CreateAvisChoicesDto, VoteDto } from './dto/avis.dto';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { Public } from '../../shared/decorators/public.decorator';

@Controller('avis')
export class AvisController {
  constructor(private readonly avisService: AvisService) {}

  @Get(':articleId/choices')
  @Public()
  async getChoices(
    @Param('articleId', ParseIntPipe) articleId: number,
    @Request() req?: any,
  ) {
    const userId = req?.user?.id;
    return this.avisService.getChoices(articleId, userId);
  }

  @Post(':articleId/choices')
  @UseGuards(JwtAuthGuard)
  async createChoices(
    @Param('articleId', ParseIntPipe) articleId: number,
    @Body() dto: CreateAvisChoicesDto,
    @Request() req: any,
  ) {
    return this.avisService.createChoices(articleId, dto, req.user.id);
  }

  @Post(':articleId/vote')
  @UseGuards(JwtAuthGuard)
  async vote(
    @Param('articleId', ParseIntPipe) articleId: number,
    @Body() dto: VoteDto,
    @Request() req: any,
  ) {
    return this.avisService.vote(articleId, dto, req.user.id);
  }

  @Get(':articleId/results')
  @Public()
  async getResults(@Param('articleId', ParseIntPipe) articleId: number) {
    return this.avisService.getResults(articleId);
  }
}
