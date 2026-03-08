import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  Request,
  BadRequestException,
} from '@nestjs/common';
import { EngagementService } from './engagement.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { ReliabilityVoteDto } from './dto/reliability-vote.dto';
import { VerdictVoteDto } from './dto/verdict-vote.dto';
import { DifficultyVoteDto } from './dto/difficulty-vote.dto';
import { EmotionalReactionDto } from './dto/emotional-reaction.dto';

@Controller('articles')
export class EngagementController {
  constructor(private engagementService: EngagementService) {}

  // ===== #12 THERMOMETER OF TRUTH =====

  /**
   * POST /articles/:id/reliability
   * Vote on article reliability (fiable/douteux/faux)
   */
  @Post(':id/reliability')
  @UseGuards(JwtAuthGuard)
  async voteReliability(
    @Param('id') articleId: string,
    @Body() dto: ReliabilityVoteDto,
    @Request() req: any,
  ) {
    const id = parseInt(articleId);
    if (isNaN(id)) throw new BadRequestException('Invalid article ID');
    
    return this.engagementService.voteReliability(id, req.user.id, dto);
  }

  /**
   * GET /articles/:id/reliability
   * Get reliability score for article
   */
  @Get(':id/reliability')
  async getReliability(
    @Param('id') articleId: string,
    @Request() req: any,
  ) {
    const id = parseInt(articleId);
    if (isNaN(id)) throw new BadRequestException('Invalid article ID');
    
    return this.engagementService.getReliabilityScore(id, req.user?.id);
  }

  // ===== #14 VERDICT OF THE PEOPLE =====

  /**
   * POST /articles/:id/verdict
   * Vote on article verdict (oui/non)
   */
  @Post(':id/verdict')
  @UseGuards(JwtAuthGuard)
  async voteVerdict(
    @Param('id') articleId: string,
    @Body() dto: VerdictVoteDto,
    @Request() req: any,
  ) {
    const id = parseInt(articleId);
    if (isNaN(id)) throw new BadRequestException('Invalid article ID');
    
    return this.engagementService.voteVerdict(id, req.user.id, dto);
  }

  /**
   * GET /articles/:id/verdict
   * Get verdict score for article
   */
  @Get(':id/verdict')
  async getVerdict(
    @Param('id') articleId: string,
    @Request() req: any,
  ) {
    const id = parseInt(articleId);
    if (isNaN(id)) throw new BadRequestException('Invalid article ID');
    
    return this.engagementService.getVerdictScore(id, req.user?.id);
  }

  // ===== #20 DIFFICULTY LEVEL =====

  /**
   * POST /articles/:id/difficulty
   * Vote on article difficulty level
   */
  @Post(':id/difficulty')
  @UseGuards(JwtAuthGuard)
  async voteDifficulty(
    @Param('id') articleId: string,
    @Body() dto: DifficultyVoteDto,
    @Request() req: any,
  ) {
    const id = parseInt(articleId);
    if (isNaN(id)) throw new BadRequestException('Invalid article ID');
    
    return this.engagementService.voteDifficulty(id, req.user.id, dto);
  }

  /**
   * GET /articles/:id/difficulty
   * Get difficulty level for article
   */
  @Get(':id/difficulty')
  async getDifficulty(
    @Param('id') articleId: string,
    @Request() req: any,
  ) {
    const id = parseInt(articleId);
    if (isNaN(id)) throw new BadRequestException('Invalid article ID');
    
    return this.engagementService.getDifficultyScore(id, req.user?.id);
  }

  // ===== #25 EMOTIONAL REACTIONS =====

  /**
   * POST /articles/:id/reactions/emotional
   * React emotionally to article (mindblown/hot/skeptical/confused)
   */
  @Post(':id/reactions/emotional')
  @UseGuards(JwtAuthGuard)
  async setEmotionalReaction(
    @Param('id') articleId: string,
    @Body() dto: EmotionalReactionDto,
    @Request() req: any,
  ) {
    const id = parseInt(articleId);
    if (isNaN(id)) throw new BadRequestException('Invalid article ID');
    
    return this.engagementService.setEmotionalReaction(id, req.user.id, dto);
  }

  /**
   * GET /articles/:id/reactions/emotional
   * Get emotional reactions for article
   */
  @Get(':id/reactions/emotional')
  async getEmotionalReactions(
    @Param('id') articleId: string,
    @Request() req: any,
  ) {
    const id = parseInt(articleId);
    if (isNaN(id)) throw new BadRequestException('Invalid article ID');
    
    return this.engagementService.getEmotionalReactions(id, req.user?.id);
  }
}
