import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { db, schema } from '../../db';
import { eq, desc, sql, count } from 'drizzle-orm';
import { createSlug } from '../../shared/utils/slug';
import sanitizeHtml from 'sanitize-html';
import { UploadService } from '../upload/upload.service';
import { AvisService } from '../avis/avis.service';
import { SummaryService } from '../gemini/summary.service';
import { FactCheckService } from '../gemini/factcheck.service';

const { articles } = schema;

@Injectable()
export class ArticlesService {
  constructor(
    private readonly uploadService: UploadService,
    private readonly avisService: AvisService,
    private readonly summaryService: SummaryService,
    private readonly factCheckService: FactCheckService,
  ) {}

  async findAll(
    page = 1,
    limit = 10,
    zone?: string,
    category?: string,
    sourceName?: string,
  ) {
    // Redis cache for trending articles - include page, limit, and sourceName in cache key
    const redis = require('../../config/redis.config').createRedisClient();
    const cacheKey = zone
      ? category
        ? `articles:${zone}:${category}:p${page}:l${limit}`
        : `articles:${zone}:all:p${page}:l${limit}`
      : (category
          ? `articles:all:${category}:p${page}:l${limit}`
          : `articles:all:all:p${page}:l${limit}`) +
        (sourceName ? `:s${sourceName}` : '');
    const cached = await redis.get(cacheKey);
    if (cached && page > 1) return JSON.parse(cached); // Don't use cache for page 1 to avoid stale data

    limit = Math.min(limit, 10000); // Augmenté pour supporter "tout afficher"
    const offset = (page - 1) * limit;

    // Build where clause based on zone, category and/or sourceName
    let whereClause: any = undefined;
    if (zone && category) {
      // Both zone and category specified
      whereClause = sql`${articles.zone} = ${zone} AND ${articles.category} = ${category}`;
    } else if (zone) {
      // Only zone specified
      whereClause = eq(articles.zone, zone as any);
    } else if (category) {
      // Only category specified
      whereClause = eq(articles.category, category as any);
    } else if (sourceName) {
      // Only sourceName specified
      whereClause = eq(articles.sourceName, sourceName as any);
    }

    const selectedFields = {
      id: articles.id,
      title: articles.title,
      slug: articles.slug,
      excerpt: articles.excerpt,
      coverImage: articles.coverImage,
      zone: articles.zone,
      category: articles.category,
      sourceName: articles.sourceName,
      sourceFavicon: articles.sourceFavicon,
      isExternal: articles.isExternal,
      readTime: articles.readTime,
      sharesCount: articles.sharesCount,
      createdAt: articles.createdAt,
      author: articles.authorId,
      rating: articles.rating,
    };

    // Query avec sélection - Tri déterministe par createdAt DESC puis id DESC pour éviter les doublons
    const allArticles = await db
      .select(selectedFields)
      .from(articles)
      .where(whereClause)
      .orderBy(desc(articles.createdAt), desc(articles.id))
      .limit(limit)
      .offset(offset);

    // Total réel
    const [{ total }] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(articles)
      .where(whereClause);

    const result = {
      data: allArticles,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };

    await redis.setex(cacheKey, 300, JSON.stringify(result)); // TTL 5min
    return result;
  }

  async findOne(id: number) {
    const article = await db
      .select()
      .from(articles)
      .where(eq(articles.id, id))
      .limit(1);
    if (!article.length) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }
    return article[0];
  }

  async findBySlug(slug: string) {
    const article = await db
      .select()
      .from(articles)
      .where(eq(articles.slug, slug))
      .limit(1);
    if (!article.length) {
      throw new NotFoundException(`Article with slug ${slug} not found`);
    }
    return article[0];
  }

  private sanitizeContent(html: string): string {
    return sanitizeHtml(html, {
      allowedTags: sanitizeHtml.defaults.allowedTags.concat([
        'img',
        'video',
        'source',
        'track',
      ]),
      allowedAttributes: {
        ...sanitizeHtml.defaults.allowedAttributes,
        img: ['src', 'alt', 'width', 'height', 'loading'],
        video: ['src', 'controls', 'width', 'height'],
        source: ['src', 'type'],
        track: ['kind', 'src', 'srclang', 'label'],
      },
    });
  }

  async create(createArticleDto: CreateArticleDto, authorId: number) {
    const slug = createSlug(createArticleDto.title);

    // Sanitize le contenu HTML
    const cleanContent = this.sanitizeContent(createArticleDto.content || '');

    const status = (
      (createArticleDto as any).status === 'draft' ? 'draft' : 'published'
    ) as 'draft' | 'published' | 'archived';

    // Ne garder que les champs valides pour le schéma DB
    const articleData = {
      title: createArticleDto.title,
      content: cleanContent,
      excerpt: createArticleDto.excerpt,
      coverImage: createArticleDto.coverImage,
      coverImagePublicId: createArticleDto.coverImagePublicId,
      type: (createArticleDto.type || 'article') as
        | 'article'
        | 'avis'
        | 'tuto'
        | 'dossier',
      zone: (createArticleDto.zone || 'pulse') as
        | 'pulse'
        | 'savoir'
        | 'avis'
        | 'forum'
        | 'place',
      category: createArticleDto.category,
      readTime: (createArticleDto as any).readTime,
      tags: (createArticleDto as any).tags || [],
      slug,
      authorId,
      isExternal: false,
      status,
      publishedAt: status === 'published' ? new Date() : null,
    };

    const created = await db.insert(articles).values(articleData).returning();

    const article = created[0];

    // Auto-create default choices for avis articles
    if (article.zone === 'avis') {
      try {
        await this.avisService.createDefaultChoices(article.id, 'opinion');
      } catch (error) {
        console.warn('Failed to create default avis choices:', error);
        // Don't throw - article creation shouldn't fail if choices fail
      }
    }

    // Generate AI summary asynchronously (don't block article creation)
    this.generateSummaryAsync(
      article.id,
      article.title,
      article.content,
      article.zone,
    );

    // Generate reliability analysis asynchronously (don't block article creation)
    this.analyzeReliabilityAsync(article.id, article.title, article.content);

    // Invalidate trending cache
    const redis = require('../../config/redis.config').createRedisClient();
    await redis.del('trending:articles:all');
    if (createArticleDto.zone)
      await redis.del(`trending:articles:${createArticleDto.zone}`);

    return article;
  }

  async update(id: number, updateArticleDto: UpdateArticleDto) {
    const existing = await this.findOne(id);

    // Sanitize le contenu HTML si présent
    const updateData: any = { ...updateArticleDto };
    if (updateData.content) {
      updateData.content = this.sanitizeContent(updateData.content);
    }

    // Mettre à jour le slug si le titre change
    if (updateData.title && updateData.title !== existing.title) {
      updateData.slug = createSlug(updateData.title);
    }

    // Mettre à jour la date de modification
    updateData.updatedAt = new Date();

    const updated = await db
      .update(articles)
      .set(updateData)
      .where(eq(articles.id, id))
      .returning();

    if (updated.length === 0) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }

    // Invalidate trending cache
    const redis = require('../../config/redis.config').createRedisClient();
    await redis.del('trending:articles:all');
    if (updateArticleDto.zone)
      await redis.del(`trending:articles:${updateArticleDto.zone}`);

    return updated[0];
  }

  async remove(id: number) {
    const existing = await this.findOne(id);

    await db.delete(articles).where(eq(articles.id, id));

    // Invalidate trending cache
    const redis = require('../../config/redis.config').createRedisClient();
    await redis.del('trending:articles:all');

    return { message: 'Article deleted successfully' };
  }

  async incrementShares(id: number) {
    const updated = await db
      .update(articles)
      .set({
        sharesCount: sql`${articles.sharesCount} + 1`,
      })
      .where(eq(articles.id, id))
      .returning();

    if (updated.length === 0) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }

    return updated[0];
  }

  async findByAuthor(authorId: number) {
    const authorArticles = await db
      .select({
        id: articles.id,
        title: articles.title,
        slug: articles.slug,
        excerpt: articles.excerpt,
        coverImage: articles.coverImage,
        zone: articles.zone,
        category: articles.category,
        readTime: articles.readTime,
        sharesCount: articles.sharesCount,
        createdAt: articles.createdAt,
        viewCount: articles.viewCount,
      })
      .from(articles)
      .where(eq(articles.authorId, authorId))
      .orderBy(desc(articles.createdAt));

    return authorArticles;
  }

  async findByIds(ids: number[]) {
    if (ids.length === 0) return [];

    const articles = await db
      .select()
      .from(schema.articles)
      .where(eq(schema.articles.status, 'published'))
      .orderBy(desc(schema.articles.createdAt));

    // Filter and return only the requested IDs
    return articles.filter((article) => ids.includes(article.id));
  }

  private async generateSummaryAsync(
    articleId: number,
    title: string,
    content: string,
    zone: string,
  ) {
    // Run in background, don't await
    this.summaryService
      .generateSummary(content, title, zone)
      .then(async (summary) => {
        if (summary) {
          try {
            await db
              .update(articles)
              .set({
                aiExcerpt: summary.excerpt,
                aiKeyPoints: summary.keyPoints,
                aiReadTime: summary.readTime,
                aiSuggestedTags: summary.tags,
              })
              .where(eq(articles.id, articleId));
          } catch (error) {
            console.error('Failed to update article with AI summary:', error);
          }
        }
      })
      .catch((error) => {
        console.error('AI summary generation failed:', error);
      });
  }

  private async analyzeReliabilityAsync(
    articleId: number,
    title: string,
    content: string,
  ) {
    // Run in background, don't await
    this.factCheckService
      .analyzeReliability(content, title)
      .then(async (reliability) => {
        if (reliability) {
          try {
            await db
              .update(articles)
              .set({
                reliabilityScore: reliability.score,
                reliabilityLevel: reliability.level,
                reliabilitySignals: reliability.signals,
                reliabilityWarning: reliability.warning,
              })
              .where(eq(articles.id, articleId));
          } catch (error) {
            console.error(
              'Failed to update article with reliability analysis:',
              error,
            );
          }
        }
      })
      .catch((error) => {
        console.error('Reliability analysis failed:', error);
      });
  }
}
