import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { db } from '../../db';
import {
  articles,
  reliabilityVotes,
  verdictVotes,
  difficultyVotes,
  emotionalReactions,
  users,
} from '../../db/schema';
import { eq, and, count, sql } from 'drizzle-orm';
import {
  ReliabilityVoteDto,
  ReliabilityResponseDto,
} from './dto/reliability-vote.dto';
import { VerdictVoteDto, VerdictResponseDto } from './dto/verdict-vote.dto';
import {
  DifficultyVoteDto,
  DifficultyResponseDto,
} from './dto/difficulty-vote.dto';
import {
  EmotionalReactionDto,
  EmotionalReactionsResponseDto,
} from './dto/emotional-reaction.dto';

@Injectable()
export class EngagementService {
  /**
   * #12 Thermometer of Truth - Post reliability vote
   */
  async voteReliability(
    articleId: number,
    userId: number,
    dto: ReliabilityVoteDto,
  ) {
    const article = await db
      .select()
      .from(articles)
      .where(eq(articles.id, articleId))
      .limit(1);
    if (!article.length) {
      throw new NotFoundException('Article not found');
    }

    // Check if user already voted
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
      // Delete old vote to allow replacement
      await db
        .delete(reliabilityVotes)
        .where(
          and(
            eq(reliabilityVotes.articleId, articleId),
            eq(reliabilityVotes.userId, userId),
          ),
        );
    }

    // Insert new vote
    await db.insert(reliabilityVotes).values({
      articleId,
      userId,
      vote: dto.vote as any,
    });

    // Recalculate score
    await this.recalculateReliabilityScore(articleId);

    // Grant points
    await this.addUserScore(userId, 1);

    return this.getReliabilityScore(articleId, userId);
  }

  /**
   * Get reliability score for an article
   */
  async getReliabilityScore(
    articleId: number,
    userId?: number,
  ): Promise<ReliabilityResponseDto> {
    const article = await db
      .select()
      .from(articles)
      .where(eq(articles.id, articleId))
      .limit(1);
    if (!article.length) {
      throw new NotFoundException('Article not found');
    }

    let userVote: string | null = null;
    if (userId) {
      const vote = await db
        .select()
        .from(reliabilityVotes)
        .where(
          and(
            eq(reliabilityVotes.articleId, articleId),
            eq(reliabilityVotes.userId, userId),
          ),
        )
        .limit(1);
      userVote = vote.length ? vote[0].vote : null;
    }

    // Ajout breakdown (fiable, douteux, faux)
    const allVotes = await db
      .select({ vote: reliabilityVotes.vote })
      .from(reliabilityVotes)
      .where(eq(reliabilityVotes.articleId, articleId));
    const breakdown = { fiable: 0, douteux: 0, faux: 0 };
    for (const v of allVotes) {
      if (v.vote === 'fiable') breakdown.fiable++;
      else if (v.vote === 'douteux') breakdown.douteux++;
      else if (v.vote === 'faux') breakdown.faux++;
    }

    return {
      score: article[0].reliabilityScore || 0,
      votes: article[0].reliabilityVotes || 0,
      breakdown,
      userVote,
    };
  }

  /**
   * #14 Verdict of the People - Post verdict vote
   */
  async voteVerdict(articleId: number, userId: number, dto: VerdictVoteDto) {
    const article = await db
      .select()
      .from(articles)
      .where(eq(articles.id, articleId))
      .limit(1);
    if (!article.length) {
      throw new NotFoundException('Article not found');
    }

    if (!article[0].verdictQuestion) {
      throw new BadRequestException(
        'This article does not have a verdict question',
      );
    }

    // Check if user already voted
    const existing = await db
      .select()
      .from(verdictVotes)
      .where(
        and(
          eq(verdictVotes.articleId, articleId),
          eq(verdictVotes.userId, userId),
        ),
      )
      .limit(1);

    if (existing.length) {
      // Update existing vote
      await db
        .update(verdictVotes)
        .set({ choice: dto.choice })
        .where(
          and(
            eq(verdictVotes.articleId, articleId),
            eq(verdictVotes.userId, userId),
          ),
        );
    } else {
      // Insert new vote
      await db.insert(verdictVotes).values({
        articleId,
        userId,
        choice: dto.choice,
      });
    }

    // Recalculate verdict scores
    await this.recalculateVerdictScore(articleId);

    // Grant points
    await this.addUserScore(userId, 1);

    return this.getVerdictScore(articleId, userId);
  }

  /**
   * Get verdict score for an article
   */
  async getVerdictScore(
    articleId: number,
    userId?: number,
  ): Promise<VerdictResponseDto> {
    const article = await db
      .select()
      .from(articles)
      .where(eq(articles.id, articleId))
      .limit(1);
    if (!article.length) {
      throw new NotFoundException('Article not found');
    }

    let userVote: string | null = null;
    if (userId) {
      const vote = await db
        .select()
        .from(verdictVotes)
        .where(
          and(
            eq(verdictVotes.articleId, articleId),
            eq(verdictVotes.userId, userId),
          ),
        )
        .limit(1);
      userVote = vote.length ? vote[0].choice : null;
    }

    const total = (article[0].verdictOui || 0) + (article[0].verdictNon || 0);
    const percentOui =
      total > 0 ? Math.round(((article[0].verdictOui || 0) / total) * 100) : 0;
    const percentNon = 100 - percentOui;

    return {
      question: article[0].verdictQuestion,
      oui: article[0].verdictOui || 0,
      non: article[0].verdictNon || 0,
      total,
      userVote,
      percentOui,
      percentNon,
    };
  }

  /**
   * #20 Difficulty Level - Vote on difficulty
   */
  async voteDifficulty(
    articleId: number,
    userId: number,
    dto: DifficultyVoteDto,
  ) {
    const article = await db
      .select()
      .from(articles)
      .where(eq(articles.id, articleId))
      .limit(1);
    if (!article.length) {
      throw new NotFoundException('Article not found');
    }

    // Check if user already voted
    const existing = await db
      .select()
      .from(difficultyVotes)
      .where(
        and(
          eq(difficultyVotes.articleId, articleId),
          eq(difficultyVotes.userId, userId),
        ),
      )
      .limit(1);

    if (existing.length) {
      // Update existing vote
      await db
        .update(difficultyVotes)
        .set({ level: dto.level as any })
        .where(
          and(
            eq(difficultyVotes.articleId, articleId),
            eq(difficultyVotes.userId, userId),
          ),
        );
    } else {
      // Insert new vote
      await db.insert(difficultyVotes).values({
        articleId,
        userId,
        level: dto.level as any,
      });
    }

    // Recalculate difficulty level
    await this.recalculateDifficultyLevel(articleId);

    // Grant points
    await this.addUserScore(userId, 1);

    return this.getDifficultyScore(articleId, userId);
  }

  /**
   * Get difficulty score for an article
   */
  async getDifficultyScore(
    articleId: number,
    userId?: number,
  ): Promise<DifficultyResponseDto> {
    const article = await db
      .select()
      .from(articles)
      .where(eq(articles.id, articleId))
      .limit(1);
    if (!article.length) {
      throw new NotFoundException('Article not found');
    }

    let userVote: string | null = null;
    if (userId) {
      const vote = await db
        .select()
        .from(difficultyVotes)
        .where(
          and(
            eq(difficultyVotes.articleId, articleId),
            eq(difficultyVotes.userId, userId),
          ),
        )
        .limit(1);
      userVote = vote.length ? vote[0].level : null;
    }

    // Get distribution of votes
    const votes = await db
      .select({
        level: difficultyVotes.level,
        count: count().mapWith(Number),
      })
      .from(difficultyVotes)
      .where(eq(difficultyVotes.articleId, articleId))
      .groupBy(difficultyVotes.level);

    const distribution = {
      debutant: 0,
      intermediaire: 0,
      avance: 0,
    };

    votes.forEach((v) => {
      if (v.level in distribution) {
        distribution[v.level] = v.count;
      }
    });

    return {
      level: article[0].difficultyLevel || null,
      votes: article[0].difficultyVotes || 0,
      userVote,
      distribution,
    };
  }

  /**
   * #25 Emotional Reactions - React to article
   */
  async setEmotionalReaction(
    articleId: number,
    userId: number,
    dto: EmotionalReactionDto,
  ) {
    // Check if article exists
    const article = await db
      .select()
      .from(articles)
      .where(eq(articles.id, articleId))
      .limit(1);
    if (!article.length) {
      throw new NotFoundException('Article not found');
    }

    // Check if user already reacted
    const existing = await db
      .select()
      .from(emotionalReactions)
      .where(
        and(
          eq(emotionalReactions.articleId, articleId),
          eq(emotionalReactions.userId, userId),
        ),
      )
      .limit(1);

    if (existing.length) {
      // Update existing reaction
      await db
        .update(emotionalReactions)
        .set({
          reactionType: dto.reactionType as any,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(emotionalReactions.articleId, articleId),
            eq(emotionalReactions.userId, userId),
          ),
        );
    } else {
      // Insert new reaction
      await db.insert(emotionalReactions).values({
        articleId,
        userId,
        reactionType: dto.reactionType as any,
      });
    }

    return this.getEmotionalReactions(articleId, userId);
  }

  /**
   * Get emotional reactions for an article
   */
  async getEmotionalReactions(
    articleId: number,
    userId?: number,
  ): Promise<EmotionalReactionsResponseDto> {
    const reactions = await db
      .select({
        type: emotionalReactions.reactionType,
        count: count().mapWith(Number),
      })
      .from(emotionalReactions)
      .where(eq(emotionalReactions.articleId, articleId))
      .groupBy(emotionalReactions.reactionType);

    const counts = {
      mindblown: 0,
      hot: 0,
      skeptical: 0,
      confused: 0,
    };

    reactions.forEach((r) => {
      if (r.type in counts) {
        counts[r.type] = r.count;
      }
    });

    let userReaction: string | null = null;
    if (userId) {
      const userReact = await db
        .select()
        .from(emotionalReactions)
        .where(
          and(
            eq(emotionalReactions.articleId, articleId),
            eq(emotionalReactions.userId, userId),
          ),
        )
        .limit(1);
      userReaction = userReact.length ? userReact[0].reactionType : null;
    }

    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    const dominant = Object.entries(counts).sort(([, a], [, b]) => b - a)[0];

    return {
      mindblown: counts.mindblown,
      hot: counts.hot,
      skeptical: counts.skeptical,
      confused: counts.confused,
      total,
      userReaction,
      dominantReaction: dominant && dominant[1] > 0 ? dominant[0] : null,
    };
  }

  /**
   * Private helper: Recalculate reliability score
   */
  private async recalculateReliabilityScore(articleId: number) {
    const votes = await db
      .select({
        vote: reliabilityVotes.vote,
        count: count().mapWith(Number),
      })
      .from(reliabilityVotes)
      .where(eq(reliabilityVotes.articleId, articleId))
      .groupBy(reliabilityVotes.vote);

    let totalScore = 0;
    let totalVotes = 0;

    votes.forEach((v) => {
      const voteValue =
        v.vote === 'fiable' ? 100 : v.vote === 'douteux' ? 50 : 0;
      totalScore += voteValue * v.count;
      totalVotes += v.count;
    });

    const avgScore = totalVotes > 0 ? Math.round(totalScore / totalVotes) : 0;

    await db
      .update(articles)
      .set({
        reliabilityScore: avgScore,
        reliabilityVotes: totalVotes,
        updatedAt: new Date(),
      })
      .where(eq(articles.id, articleId));
  }

  /**
   * Private helper: Recalculate verdict scores
   */
  private async recalculateVerdictScore(articleId: number) {
    const votes = await db
      .select({
        choice: verdictVotes.choice,
        count: count().mapWith(Number),
      })
      .from(verdictVotes)
      .where(eq(verdictVotes.articleId, articleId))
      .groupBy(verdictVotes.choice);

    let ouiCount = 0;
    let nonCount = 0;

    votes.forEach((v) => {
      if (v.choice === 'oui') {
        ouiCount = v.count;
      } else if (v.choice === 'non') {
        nonCount = v.count;
      }
    });

    // Check if Non > 60% and notify author
    const total = ouiCount + nonCount;
    if (total > 0 && nonCount / total > 0.6) {
      const article = await db
        .select()
        .from(articles)
        .where(eq(articles.id, articleId))
        .limit(1);
      if (article.length) {
        // TODO: Send notification to author
        // "La majorité n'est pas d'accord avec toi — tu dois répondre !"
      }
    }

    await db
      .update(articles)
      .set({
        verdictOui: ouiCount,
        verdictNon: nonCount,
        updatedAt: new Date(),
      })
      .where(eq(articles.id, articleId));
  }

  /**
   * Private helper: Recalculate difficulty level based on majority
   */
  private async recalculateDifficultyLevel(articleId: number) {
    const votes = await db
      .select({
        level: difficultyVotes.level,
        count: count().mapWith(Number),
      })
      .from(difficultyVotes)
      .where(eq(difficultyVotes.articleId, articleId))
      .groupBy(difficultyVotes.level);

    let majorityLevel: 'debutant' | 'intermediaire' | 'avance' | null = null;
    let maxCount = 0;
    let totalVotes = 0;

    votes.forEach((v) => {
      totalVotes += v.count;
      if (v.count > maxCount) {
        maxCount = v.count;
        majorityLevel = v.level;
      }
    });

    await db
      .update(articles)
      .set({
        difficultyLevel: majorityLevel,
        difficultyVotes: totalVotes,
        updatedAt: new Date(),
      })
      .where(eq(articles.id, articleId));
  }

  /**
   * Add score points to user
   */
  private async addUserScore(userId: number, points: number) {
    const user = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    if (!user.length) return;

    const newScore = (user[0].score || 0) + points;

    // Determine badges to award based on score
    const badges = [...(user[0].badges || [])];
    if (newScore >= 10 && !badges.includes('Nouveau')) badges.push('Nouveau');
    if (newScore >= 50 && !badges.includes('Contributeur'))
      badges.push('Contributeur');
    if (newScore >= 150 && !badges.includes('Actif')) badges.push('Actif');
    if (newScore >= 300 && !badges.includes('Expert')) badges.push('Expert');
    if (newScore >= 500 && !badges.includes('Légende')) badges.push('Légende');

    await db
      .update(users)
      .set({
        score: newScore,
        badges,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  }
}
