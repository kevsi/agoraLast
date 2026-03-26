import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  ParseIntPipe,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { ReliabilityService } from './reliability.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../../shared/guards/optional-jwt-auth.guard';

// Guard optionnel — permet les requêtes anonymes (pour GET)
// Si tu n'as pas OptionalJwtAuthGuard, utilise simplement JwtAuthGuard
// et retire le userId null du service

@Controller('articles/:id/reliability')
export class ReliabilityController {
  constructor(private readonly reliabilityService: ReliabilityService) {}

  // GET /articles/:id/reliability
  // Accessible sans connexion — userVote sera null
  @Get()
  @UseGuards(OptionalJwtAuthGuard)
  async getReliability(
    @Param('id', ParseIntPipe) articleId: number,
    @Request() req: any,
  ) {
    const userId = req.user?.id ?? null;
    return this.reliabilityService.getReliability(articleId, userId);
  }

  // POST /articles/:id/reliability
  // Connexion obligatoire
  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async castVote(
    @Param('id', ParseIntPipe) articleId: number,
    @Body() body: { vote?: string },
    @Request() req: any,
  ) {
    console.log('body reçu:', body); // DEBUG
    const vote = body?.vote;

    if (!vote || !['fiable', 'douteux', 'faux'].includes(vote)) {
      throw new BadRequestException(
        `Vote invalide "${vote}". Valeurs acceptées : fiable, douteux, faux`,
      );
    }

    return this.reliabilityService.castVote(
      articleId,
      req.user.id,
      vote as 'fiable' | 'douteux' | 'faux',
    );
  }
}
