import { Injectable, NotFoundException } from '@nestjs/common';
import { db } from '../../db';
import { articles } from '../../db/schema';
import { eq, desc, and, sql } from 'drizzle-orm';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { createSlug } from '../../shared/utils/slug';
import sanitizeHtml from 'sanitize-html';
import { UploadService } from '../upload/upload.service';
import { AvisService } from '../avis/avis.service';

const sanitizeOptions = {
  allowedTags: [
    'h1','h2','h3','p','strong','em','u','s','a',
    'ul','ol','li','blockquote','code','pre','img','hr','br','mark'
  ],
  allowedAttributes: {
    'a': ['href', 'target'],
    'img': ['src', 'alt', 'width', 'height'],
    'code': ['class'],
    'pre': ['class']
  }
};

@Injectable()
export class ArticlesService {
  constructor(
    private readonly uploadService: UploadService,
    private readonly avisService: AvisService,
  ) {}
  async findAll(page = 1, limit = 10, zone?: string) {
    const offset = (page - 1) * limit;
    
    // Build WHERE clause
    const whereClause = zone ? eq(articles.zone, zone as any) : undefined;
    
    // Query with optional zone filter
    const allArticles = await db
      .select()
      .from(articles)
      .where(whereClause)
      .orderBy(desc(articles.createdAt))
      .limit(limit)
      .offset(offset);
    
    return {
      data: allArticles,
      meta: {
        total: allArticles.length,
        page,
        limit,
        totalPages: Math.ceil(allArticles.length / limit),
      },
    };
  }

  async findOne(id: number) {
    const article = await db.select().from(articles).where(eq(articles.id, id)).limit(1);
    if (!article.length) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }
    return article[0];
  }

  async findBySlug(slug: string) {
    const article = await db.select().from(articles).where(eq(articles.slug, slug)).limit(1);
    if (!article.length) {
      throw new NotFoundException(`Article with slug ${slug} not found`);
    }
    return article[0];
  }

  async create(createArticleDto: CreateArticleDto, authorId: number) {
    const slug = createSlug(createArticleDto.title);
    
    // Sanitize le contenu HTML
    const cleanContent = sanitizeHtml(createArticleDto.content || '', sanitizeOptions);
    
    const created = await db.insert(articles).values({
      ...createArticleDto,
      content: cleanContent,
      slug,
      authorId,
      status: 'published',
      publishedAt: new Date(),
    }).returning();
    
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
    
    return article;
  }

  async update(id: number, updateArticleDto: UpdateArticleDto) {
    // Fetch existing article to check for old image
    const existing = await db.select().from(articles).where(eq(articles.id, id)).limit(1);
    
    if (!existing.length) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }

    const oldArticle = existing[0];

    // If a new image is provided and old image exists, delete old image
    if (updateArticleDto.coverImagePublicId && oldArticle.coverImagePublicId) {
      try {
        await this.uploadService.deleteImage(oldArticle.coverImagePublicId);
      } catch (error) {
        // Log error but don't fail the update
        console.error('Failed to delete old image:', error);
      }
    }

    const updated = await db
      .update(articles)
      .set({ ...updateArticleDto, updatedAt: new Date() })
      .where(eq(articles.id, id))
      .returning();
    
    if (!updated.length) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }
    return updated[0];
  }

  async remove(id: number) {
    // Fetch article to get coverImagePublicId
    const article = await db.select().from(articles).where(eq(articles.id, id)).limit(1);
    
    if (!article.length) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }

    // Delete image from Cloudinary if it exists
    if (article[0].coverImagePublicId) {
      try {
        await this.uploadService.deleteImage(article[0].coverImagePublicId);
      } catch (error) {
        // Log error but don't fail the deletion
        console.error('Failed to delete image:', error);
      }
    }

    const deleted = await db.delete(articles).where(eq(articles.id, id)).returning();
    if (!deleted.length) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }
    return deleted[0];
  }

  async incrementShares(id: number) {
    try {
      // Increment shares count
      await db
        .update(articles)
        .set({ sharesCount: sql`${articles.sharesCount} + 1` })
        .where(eq(articles.id, id));

      // Fetch and return the updated count
      const [{ sharesCount }] = await db
        .select({ sharesCount: articles.sharesCount })
        .from(articles)
        .where(eq(articles.id, id));

      return { sharesCount };
    } catch (error) {
      console.error('[Articles] Error incrementing shares:', error);
      throw new Error('Failed to increment shares');
    }
  }
}
