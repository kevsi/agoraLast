import { Injectable } from '@nestjs/common';
import { db } from '../../db';
import { reactions } from '../../db/schema';
import { eq, and } from 'drizzle-orm';
import { CreateReactionDto } from './dto/create-reaction.dto';

@Injectable()
export class ReactionsService {
  async findByTarget(targetId: number, targetType: string) {
    return db
      .select()
      .from(reactions)
      .where(
        and(
          eq(reactions.targetId, targetId),
          eq(reactions.targetType, targetType),
        ),
      );
  }

  async create(createReactionDto: CreateReactionDto, userId: number) {
    // Check if reaction already exists
    const existing = await db
      .select()
      .from(reactions)
      .where(
        and(
          eq(reactions.targetId, createReactionDto.targetId),
          eq(reactions.targetType, createReactionDto.targetType),
          eq(reactions.userId, userId),
        ),
      );

    if (existing.length > 0) {
      // Update existing reaction
      const updated = await db
        .update(reactions)
        .set({ reactionType: createReactionDto.reactionType })
        .where(eq(reactions.id, existing[0].id))
        .returning();
      return updated[0];
    }

    const created = await db
      .insert(reactions)
      .values({
        ...createReactionDto,
        userId,
      })
      .returning();
    return created[0];
  }

  async remove(userId: number, targetId: number, targetType: string) {
    const deleted = await db
      .delete(reactions)
      .where(
        and(
          eq(reactions.userId, userId),
          eq(reactions.targetId, targetId),
          eq(reactions.targetType, targetType),
        ),
      )
      .returning();
    return deleted[0];
  }
}
