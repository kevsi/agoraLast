import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { db } from '../../db';
import { articles, avisChoices, avisVotes, users } from '../../db/schema';
import { eq, and, isNull } from 'drizzle-orm';
import {
  CreateAvisChoicesDto,
  VoteDto,
  AvisChoicesResultDto,
} from './dto/avis.dto';
import { SocketGateway } from '../../socket/socket.gateway';

const DEFAULT_CHOICE_TEMPLATES = {
  film: [
    { label: "Chef-d'œuvre", emoji: '🏆', color: '#facc15' },
    { label: 'Très bon', emoji: '👍', color: '#22c55e' },
    { label: 'Moyen', emoji: '😐', color: '#f59e0b' },
    { label: 'Décevant', emoji: '👎', color: '#ef4444' },
    { label: 'Pas vu', emoji: '👀', color: '#6b7280' },
  ],
  produit: [
    { label: "Je l'achète", emoji: '🛒', color: '#22c55e' },
    { label: 'Peut-être', emoji: '🤔', color: '#f59e0b' },
    { label: 'Trop cher', emoji: '💸', color: '#ef4444' },
    { label: "Je l'ai déjà", emoji: '✅', color: '#6b7280' },
  ],
  opinion: [
    { label: "D'accord", emoji: '✅', color: '#22c55e' },
    { label: "Pas d'accord", emoji: '❌', color: '#ef4444' },
    { label: 'Nuancé', emoji: '🤔', color: '#f59e0b' },
    { label: 'Sans opinion', emoji: '🤷', color: '#6b7280' },
  ],
};

@Injectable()
export class AvisService {
  constructor(private socketGateway: SocketGateway) {}

  async createChoices(
    articleId: number,
    dto: CreateAvisChoicesDto,
    userId: number,
  ): Promise<any> {
    // Verify article exists and belongs to user (or user is admin)
    const article = await db
      .select()
      .from(articles)
      .where(eq(articles.id, articleId))
      .limit(1);

    if (!article.length) {
      throw new NotFoundException(`Article #${articleId} non trouvé`);
    }

    if (article[0].authorId !== userId) {
      throw new BadRequestException(
        "Seul l'auteur peut créer des choix pour cet avis",
      );
    }

    if (article[0].zone !== 'avis') {
      throw new BadRequestException("Cet article n'est pas un avis");
    }

    if (article[0].hasChoices) {
      throw new BadRequestException('Les choix existent déjà pour cet avis');
    }

    // Verify deadline is in future
    const deadlineDate = new Date(dto.deadline);
    if (deadlineDate <= new Date()) {
      throw new BadRequestException('La date limite doit être dans le futur');
    }

    // Create choices
    const createdChoices: any[] = [];
    for (let i = 0; i < dto.choices.length; i++) {
      const choice = dto.choices[i];
      const created = await db
        .insert(avisChoices)
        .values({
          articleId,
          label: choice.label,
          emoji: choice.emoji,
          color: choice.color,
          votesCount: 0,
          order: i,
          createdAt: new Date(),
        })
        .returning();
      createdChoices.push(created[0]);
    }

    // Update article with choices metadata
    await db
      .update(articles)
      .set({
        hasChoices: true,
        choicesLabel: dto.label,
        choicesDeadline: deadlineDate,
      })
      .where(eq(articles.id, articleId));

    return {
      success: true,
      choices: createdChoices,
      question: dto.label,
      deadline: deadlineDate,
    };
  }

  async getChoices(
    articleId: number,
    userId?: number,
  ): Promise<AvisChoicesResultDto> {
    // Fetch article
    const article = await db
      .select()
      .from(articles)
      .where(eq(articles.id, articleId))
      .limit(1);

    if (!article.length) {
      throw new NotFoundException(`Article #${articleId} non trouvé`);
    }

    const art = article[0];

    if (!art.hasChoices) {
      throw new BadRequestException("Cet avis n'a pas de choix configurés");
    }

    // Fetch all choices
    const choices = await db
      .select()
      .from(avisChoices)
      .where(eq(avisChoices.articleId, articleId));

    // Fetch all votes
    const allVotes = await db
      .select()
      .from(avisVotes)
      .where(eq(avisVotes.articleId, articleId));

    // Calculate totals
    const totalVotes = allVotes.length;
    const votesByChoice: { [key: number]: number } = {};

    choices.forEach((choice) => {
      votesByChoice[choice.id] = 0;
    });

    allVotes.forEach((vote) => {
      votesByChoice[vote.choiceId] = (votesByChoice[vote.choiceId] || 0) + 1;
    });

    // Check if user voted
    let userVote: { choiceId: number; choiceLabel: string } | undefined;
    if (userId) {
      const userVoteRecord = allVotes.find((v) => v.userId === userId);
      if (userVoteRecord) {
        const choiceLabel = choices.find(
          (c) => c.id === userVoteRecord.choiceId,
        )?.label;
        userVote = {
          choiceId: userVoteRecord.choiceId,
          choiceLabel: choiceLabel || '',
        };
      }
    }

    // Check if expired
    const now = new Date();
    const isExpired = art.choicesDeadline
      ? new Date(art.choicesDeadline) <= now
      : false;

    // Format distribution
    const distribution = choices.map((choice) => ({
      choiceId: choice.id,
      label: choice.label,
      emoji: choice.emoji,
      color: choice.color,
      count: votesByChoice[choice.id] || 0,
      percent:
        totalVotes > 0
          ? Math.round(((votesByChoice[choice.id] || 0) / totalVotes) * 100)
          : 0,
    }));

    // Calculate time remaining
    let timeRemaining = 'Expiré';
    if (!isExpired && art.choicesDeadline) {
      const diff = new Date(art.choicesDeadline).getTime() - now.getTime();
      if (diff > 0) {
        const days = Math.floor(diff / 86400000);
        const hours = Math.floor((diff % 86400000) / 3600000);
        const minutes = Math.floor((diff % 3600000) / 60000);
        const seconds = Math.floor((diff % 60000) / 1000);

        if (days > 0) {
          timeRemaining = `${days}j ${hours}h ${minutes}min`;
        } else if (hours > 0) {
          timeRemaining = `${hours}h ${minutes}min`;
        } else if (minutes > 0) {
          timeRemaining = `${minutes}min ${seconds}s`;
        } else {
          timeRemaining = `${seconds}s`;
        }
      }
    }

    return {
      choices: distribution.map((c) => ({
        id: c.choiceId,
        label: c.label,
        emoji: c.emoji,
        color: c.color,
        count: c.count,
        percent: c.percent,
      })),
      question: art.choicesLabel || '',
      totalVotes,
      isExpired,
      timeRemaining,
      userVote,
      distribution,
    };
  }

  async vote(
    articleId: number,
    dto: VoteDto,
    userId: number,
  ): Promise<AvisChoicesResultDto> {
    // Fetch article
    const article = await db
      .select()
      .from(articles)
      .where(eq(articles.id, articleId))
      .limit(1);

    if (!article.length) {
      throw new NotFoundException(`Article #${articleId} non trouvé`);
    }

    const art = article[0];

    if (!art.hasChoices) {
      throw new BadRequestException("Cet avis n'a pas de choix configurés");
    }

    // Check if deadline passed
    const now = new Date();
    if (art.choicesDeadline && new Date(art.choicesDeadline) <= now) {
      throw new BadRequestException('Les votes sont fermés pour cet avis');
    }

    // Verify choice exists
    const choice = await db
      .select()
      .from(avisChoices)
      .where(
        and(
          eq(avisChoices.id, dto.choiceId),
          eq(avisChoices.articleId, articleId),
        ),
      )
      .limit(1);

    if (!choice.length) {
      throw new NotFoundException(`C hoix #${dto.choiceId} non trouvé`);
    }

    // Check if user already voted
    const existing = await db
      .select()
      .from(avisVotes)
      .where(
        and(eq(avisVotes.articleId, articleId), eq(avisVotes.userId, userId)),
      )
      .limit(1);

    if (existing.length) {
      throw new BadRequestException('Tu as déjà voté pour cet avis');
    }

    // Add vote
    await db.insert(avisVotes).values({
      articleId,
      choiceId: dto.choiceId,
      userId,
      createdAt: new Date(),
    });

    // Increment choice votes_count
    await db
      .update(avisChoices)
      .set({ votesCount: choice[0].votesCount + 1 })
      .where(eq(avisChoices.id, dto.choiceId));

    // Get updated stats
    const result = await this.getChoices(articleId, userId);

    // Emit via socket.io
    try {
      this.socketGateway.emitAvisVote(articleId, result);
    } catch (err) {
      console.error('[Avis] Error emitting socket event:', err);
    }

    return result;
  }

  async getResults(articleId: number): Promise<AvisChoicesResultDto> {
    // Always accessible, even after deadline/expiration
    return this.getChoices(articleId);
  }

  async createDefaultChoices(
    articleId: number,
    template: 'film' | 'produit' | 'opinion' = 'opinion',
  ) {
    const choicesTemplate =
      DEFAULT_CHOICE_TEMPLATES[template] || DEFAULT_CHOICE_TEMPLATES.opinion;

    // Only create if not already created
    const article = await db
      .select()
      .from(articles)
      .where(eq(articles.id, articleId))
      .limit(1);

    if (article.length && article[0].hasChoices) {
      return; // Already has choices
    }

    const deadline = new Date();
    deadline.setHours(deadline.getHours() + 72); // 72 hours from now

    const createdChoices: any[] = [];
    for (let i = 0; i < choicesTemplate.length; i++) {
      const choice = choicesTemplate[i];
      const created = await db
        .insert(avisChoices)
        .values({
          articleId,
          label: choice.label,
          emoji: choice.emoji,
          color: choice.color,
          votesCount: 0,
          order: i,
          createdAt: new Date(),
        })
        .returning();
      createdChoices.push(created[0]);
    }

    // Update article
    await db
      .update(articles)
      .set({
        hasChoices: true,
        choicesLabel: "Qu'en penses-tu ?",
        choicesDeadline: deadline,
      })
      .where(eq(articles.id, articleId));

    return { success: true, choices: createdChoices };
  }
}
