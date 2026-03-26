import { Injectable } from '@nestjs/common';
import { db } from '../../db';
import { votes } from '../../db/schema';
import { eq, and } from 'drizzle-orm';
import { CreateVoteDto } from './dto/create-vote.dto';

@Injectable()
export class VotesService {
  async findByTarget(targetId: number, targetType: string) {
    return db
      .select()
      .from(votes)
      .where(
        and(eq(votes.targetId, targetId), eq(votes.targetType, targetType)),
      );
  }

  async create(createVoteDto: CreateVoteDto, userId: number) {
    // Check if vote already exists
    const existing = await db
      .select()
      .from(votes)
      .where(
        and(
          eq(votes.targetId, createVoteDto.targetId),
          eq(votes.targetType, createVoteDto.targetType),
          eq(votes.userId, userId),
        ),
      );

    if (existing.length > 0) {
      // Update existing vote
      const updated = await db
        .update(votes)
        .set({ voteType: createVoteDto.voteType })
        .where(eq(votes.id, existing[0].id))
        .returning();
      return updated[0];
    }

    const created = await db
      .insert(votes)
      .values({
        ...createVoteDto,
        userId,
      })
      .returning();
    return created[0];
  }

  async remove(userId: number, targetId: number, targetType: string) {
    const deleted = await db
      .delete(votes)
      .where(
        and(
          eq(votes.userId, userId),
          eq(votes.targetId, targetId),
          eq(votes.targetType, targetType),
        ),
      )
      .returning();
    return deleted[0];
  }
}
