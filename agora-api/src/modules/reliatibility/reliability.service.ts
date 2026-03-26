import { Injectable, NotFoundException } from '@nestjs/common';
import { db } from '../../db';
import { articles } from '../../db/schema';
import { reliabilityVotes } from '../../db/schema/reliability-votes.schema';
import { eq, and, count, sql } from 'drizzle-orm';

export interface ReliabilityResult {
  score: number; // 0-100
  votes: number; // total votes
  breakdown: {
    fiable: number;
    douteux: number;
    faux: number;
  };
  userVote: 'fiable' | 'douteux' | 'faux' | null;
}

@Injectable()
export class ReliabilityService {
  // ─── GET : score + vote de l'utilisateur ──────────────────
  async getReliability(
    articleId: number,
    userId: number | null,
  ): Promise<ReliabilityResult> {
    // Vérifie que l'article existe
    const article = await db
      .select({ id: articles.id })
      .from(articles)
      .where(eq(articles.id, articleId))
      .limit(1);

    if (!article.length) throw new NotFoundException('Article introuvable');

    // Compte les votes par type
    const breakdown = await db
      .select({
        vote: reliabilityVotes.vote,
        count: count(),
      })
      .from(reliabilityVotes)
      .where(eq(reliabilityVotes.articleId, articleId))
      .groupBy(reliabilityVotes.vote);

    const counts = { fiable: 0, douteux: 0, faux: 0 };
    let totalVotes = 0;

    for (const row of breakdown) {
      counts[row.vote] = Number(row.count);
      totalVotes += Number(row.count);
    }

    // Score de fiabilité :
    // fiable = +1 point | douteux = 0 point | faux = -1 point
    // Normalisé 0-100 avec pondération
    const score =
      totalVotes === 0
        ? 0
        : Math.round(
            Math.max(
              0,
              Math.min(
                100,
                ((counts.fiable - counts.faux) / totalVotes) * 50 + 50,
              ),
            ),
          );

    // Vote de l'utilisateur connecté
    let userVote: 'fiable' | 'douteux' | 'faux' | null = null;
    if (userId) {
      const existing = await db
        .select({ vote: reliabilityVotes.vote })
        .from(reliabilityVotes)
        .where(
          and(
            eq(reliabilityVotes.articleId, articleId),
            eq(reliabilityVotes.userId, userId),
          ),
        )
        .limit(1);

      userVote = existing[0]?.vote ?? null;
    }

    return { score, votes: totalVotes, breakdown: counts, userVote };
  }

  // ─── POST : voter ou changer/annuler son vote ─────────────
  async castVote(
    articleId: number,
    userId: number,
    vote: 'fiable' | 'douteux' | 'faux',
  ): Promise<ReliabilityResult> {
    // Vérifie que l'article existe
    const article = await db
      .select({ id: articles.id })
      .from(articles)
      .where(eq(articles.id, articleId))
      .limit(1);

    if (!article.length) throw new NotFoundException('Article introuvable');

    // Cherche un vote existant
    const existing = await db
      .select()
      .from(reliabilityVotes)
      .where(
        and(
          eq(reliabilityVotes.articleId, articleId),
          eq(reliabilityVotes.userId, userId),
        ),
      )
      .limit(1);

    if (existing.length) {
      if (existing[0].vote === vote) {
        // Même vote → annulation (toggle)
        await db
          .delete(reliabilityVotes)
          .where(eq(reliabilityVotes.id, existing[0].id));
      } else {
        // Vote différent → mise à jour
        await db
          .update(reliabilityVotes)
          .set({ vote })
          .where(eq(reliabilityVotes.id, existing[0].id));
      }
    } else {
      // Nouveau vote
      await db.insert(reliabilityVotes).values({
        articleId,
        userId,
        vote,
      });
    }

    // Retourne le state mis à jour
    return this.getReliability(articleId, userId);
  }
}
