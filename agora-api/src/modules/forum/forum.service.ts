import { Injectable, NotFoundException } from '@nestjs/common';
import { db } from '../../db';
import { debates, debateArguments, users } from '../../db/schema';
import { eq, desc, sql } from 'drizzle-orm';
import { CreateDebatDto } from './dto/create-debat.dto';
import { CreateArgumentDto } from './dto/create-argument.dto';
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
export class ForumService {
  async findAllDebates(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    // Jointure auteur : le front affiche @username (ChaosCard, /forum) —
    // l'absence d'auteur avait poussé les pages à en fabriquer un
    // (`user${index + 1}`, constat d'audit du 2026-12-11).
    const rows = await db
      .select({
        debate: debates,
        author: {
          id: users.id,
          username: users.username,
          avatar: users.avatar,
        },
      })
      .from(debates)
      .leftJoin(users, eq(debates.authorId, users.id))
      .orderBy(desc(debates.createdAt))
      .limit(limit)
      .offset(offset);
    const allDebates = rows.map((row) => ({
      ...row.debate,
      author: row.author ?? {
        id: row.debate.authorId,
        username: `auteur-${row.debate.authorId}`,
      },
    }));
    return {
      data: allDebates,
      meta: {
        total: allDebates.length,
        page,
        limit,
        totalPages: Math.ceil(allDebates.length / limit),
      },
    };
  }

  async findDebate(id: number) {
    const debate = await db
      .select()
      .from(debates)
      .where(eq(debates.id, id))
      .limit(1);
    if (!debate.length)
      throw new NotFoundException(`Debate with ID ${id} not found`);
    return debate[0];
  }

  async createDebate(createDebatDto: CreateDebatDto, authorId: number) {
    // Sanitize le contenu HTML
    const cleanDescription = sanitizeHtml(
      createDebatDto.description || '',
      sanitizeOptions,
    );

    const created = await db
      .insert(debates)
      .values({
        title: createDebatDto.title,
        description: cleanDescription,
        category: createDebatDto.category ?? 'discussions',
        authorId,
      })
      .returning();
    return created[0];
  }

  async findArguments(debateId: number) {
    return db
      .select()
      .from(debateArguments)
      .where(eq(debateArguments.debateId, debateId));
  }

  async createArgument(createArgumentDto: CreateArgumentDto, authorId: number) {
    // Sanitize le contenu
    const cleanContent = sanitizeHtml(
      createArgumentDto.content || '',
      sanitizeOptions,
    );

    const created = await db
      .insert(debateArguments)
      .values({
        ...createArgumentDto,
        content: cleanContent,
        authorId,
      })
      .returning();

    // Update counts using SQL
    if (createArgumentDto.side === 'pour') {
      await db
        .update(debates)
        .set({ pourCount: sql`${debates.pourCount} + 1` })
        .where(eq(debates.id, createArgumentDto.debateId));
    } else {
      await db
        .update(debates)
        .set({ contreCount: sql`${debates.contreCount} + 1` })
        .where(eq(debates.id, createArgumentDto.debateId));
    }

    return created[0];
  }

  async incrementShares(id: number) {
    try {
      // Increment shares count
      await db
        .update(debates)
        .set({ sharesCount: sql`${debates.sharesCount} + 1` })
        .where(eq(debates.id, id));

      // Fetch and return the updated count
      const [{ sharesCount }] = await db
        .select({ sharesCount: debates.sharesCount })
        .from(debates)
        .where(eq(debates.id, id));

      return { sharesCount };
    } catch (error) {
      console.error('[Forum] Error incrementing shares:', error);
      throw new Error('Failed to increment shares');
    }
  }
}
