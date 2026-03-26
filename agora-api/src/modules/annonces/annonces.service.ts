import { Injectable, NotFoundException } from '@nestjs/common';
import { db } from '../../db';
import { annonces } from '../../db/schema';
import { eq, sql, desc } from 'drizzle-orm';
import { CreateAnnonceDto } from './dto/create-annonce.dto';
import { UpdateAnnonceDto } from './dto/update-annonce.dto';
import sanitizeHtml from 'sanitize-html';

const sanitizeOptions = {
  allowedTags: [
    'h1',
    'h2',
    'h3',
    'p',
    'strong',
    'em',
    'u',
    's',
    'a',
    'ul',
    'ol',
    'li',
    'blockquote',
    'code',
    'pre',
    'img',
    'hr',
    'br',
    'mark',
  ],
  allowedAttributes: {
    a: ['href', 'target'],
    img: ['src', 'alt', 'width', 'height'],
    code: ['class'],
    pre: ['class'],
  },
};

@Injectable()
export class AnnoncesService {
  async findAll(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const allAnnonces = await db
      .select()
      .from(annonces)
      .orderBy(desc(annonces.createdAt))
      .limit(limit)
      .offset(offset);

    return {
      data: allAnnonces,
      meta: {
        total: allAnnonces.length,
        page,
        limit,
        totalPages: Math.ceil(allAnnonces.length / limit),
      },
    };
  }

  async findOne(id: number) {
    const annonce = await db
      .select()
      .from(annonces)
      .where(eq(annonces.id, id))
      .limit(1);
    if (!annonce.length)
      throw new NotFoundException(`Annonce with ID ${id} not found`);
    return annonce[0];
  }

  async create(createAnnonceDto: CreateAnnonceDto, authorId: number) {
    // Sanitize le contenu HTML
    const cleanDescription = sanitizeHtml(
      createAnnonceDto.description || '',
      sanitizeOptions,
    );

    const created = await db
      .insert(annonces)
      .values({
        ...createAnnonceDto,
        description: cleanDescription,
        authorId,
      })
      .returning();
    return created[0];
  }

  async update(id: number, updateAnnonceDto: UpdateAnnonceDto) {
    const updated = await db
      .update(annonces)
      .set({ ...updateAnnonceDto, updatedAt: new Date() })
      .where(eq(annonces.id, id))
      .returning();
    if (!updated.length)
      throw new NotFoundException(`Annonce with ID ${id} not found`);
    return updated[0];
  }

  async remove(id: number) {
    const deleted = await db
      .delete(annonces)
      .where(eq(annonces.id, id))
      .returning();
    if (!deleted.length)
      throw new NotFoundException(`Annonce with ID ${id} not found`);
    return deleted[0];
  }

  async incrementShares(id: number) {
    try {
      // Increment shares count
      await db
        .update(annonces)
        .set({ sharesCount: sql`${annonces.sharesCount} + 1` })
        .where(eq(annonces.id, id));

      // Fetch and return the updated count
      const [{ sharesCount }] = await db
        .select({ sharesCount: annonces.sharesCount })
        .from(annonces)
        .where(eq(annonces.id, id));

      return { sharesCount };
    } catch (error) {
      console.error('[Annonces] Error incrementing shares:', error);
      throw new Error('Failed to increment shares');
    }
  }
}
