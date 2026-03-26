import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Query,
  Body,
  ParseIntPipe,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ArticlesService } from './articles.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { Public } from '../../shared/decorators/public.decorator';
import { RecommendationService } from '../gemini/recommendation.service';

@Controller('articles')
export class ArticlesController {
  constructor(
    private readonly articlesService: ArticlesService,
    private readonly recommendationService: RecommendationService,
  ) {}

  @Get()
  @Public()
  async findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('zone') zone?: string,
    @Query('category') category?: string,
    @Query('sourceName') sourceName?: string,
  ) {
    return this.articlesService.findAll(
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 10,
      zone,
      category,
      sourceName,
    );
  }

  @Get('slug/:slug')
  @Public()
  async findBySlug(@Param('slug') slug: string) {
    return this.articlesService.findBySlug(slug);
  }

  @Get(':id')
  @Public()
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.articlesService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(
    @Body() createArticleDto: CreateArticleDto,
    @Request() req: any,
  ) {
    return this.articlesService.create(createArticleDto, req.user.id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateArticleDto: UpdateArticleDto,
  ) {
    return this.articlesService.update(id, updateArticleDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.articlesService.remove(id);
  }

  @Get('me/published')
  @UseGuards(JwtAuthGuard)
  async getPublishedByMe(@Request() req: any) {
    return this.articlesService.findByAuthor(req.user.id);
  }

  @Post(':id/share')
  @Public()
  async shareArticle(@Param('id', ParseIntPipe) id: number) {
    return this.articlesService.incrementShares(id);
  }

  @Get('recommendations')
  @UseGuards(JwtAuthGuard)
  async getRecommendations(@Request() req: any) {
    const recommendedIds = await this.recommendationService.getRecommendations(
      req.user.id,
    );

    // Get full article objects for the recommended IDs
    const recommendedArticles =
      await this.articlesService.findByIds(recommendedIds);

    return recommendedArticles;
  }
}
