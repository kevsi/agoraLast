import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { db, schema } from '../../db';
import { eq, and, asc, desc, isNull, sql } from 'drizzle-orm';
import { CreateCommentDto, UpdateCommentDto } from './dto/create-comment.dto';
import { CommentResponseDto } from './dto/comment-response.dto';
import { ModerationService } from '../gemini/moderation.service';

const { comments, users, commentLikes, commentPins } = schema;

@Injectable()
export class CommentsService {
  constructor(private readonly moderationService: ModerationService) {}
  async getComments(
    targetId: number,
    targetType: string,
    page = 1,
    limit = 10,
    userId?: number,
  ): Promise<{
    data: CommentResponseDto[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    try {
      limit = Math.min(limit, 50);
      const offset = (page - 1) * limit;

      // Get root comments (depth = 0) for this target
      const rootComments = await db
        .select()
        .from(comments)
        .where(
          and(
            eq(comments.targetId, targetId),
            eq(comments.targetType, targetType),
            eq(comments.depth, 0),
            isNull(comments.deletedAt),
          ),
        )
        .orderBy(desc(comments.createdAt))
        .limit(limit)
        .offset(offset);

      // Get total count
      const [{ total }] = await db
        .select({ total: sql<number>`count(*)::int` })
        .from(comments)
        .where(
          and(
            eq(comments.targetId, targetId),
            eq(comments.targetType, targetType),
            eq(comments.depth, 0),
            isNull(comments.deletedAt),
          ),
        );

      const totalPages = Math.ceil(total / limit);

      // Format comments with author data and userLiked status
      const formattedComments = await Promise.all(
        rootComments.map((comment) => this.formatComment(comment, userId)),
      );

      return {
        data: formattedComments,
        total,
        page,
        totalPages,
      };
    } catch (error) {
      console.error('[Comments] Error in getComments:', error);
      throw new InternalServerErrorException(
        `Failed to fetch comments: ${error.message}`,
      );
    }
  }

  async getReplies(
    commentId: number,
    userId?: number,
  ): Promise<CommentResponseDto[]> {
    const parentComment = await db
      .select()
      .from(comments)
      .where(eq(comments.id, commentId))
      .limit(1);

    if (!parentComment.length) {
      throw new NotFoundException(`Commentaire #${commentId} non trouvé`);
    }

    // Get all replies (depth = 1)
    const replies = await db
      .select()
      .from(comments)
      .where(
        and(
          eq(comments.parentId, commentId),
          eq(comments.depth, 1),
          isNull(comments.deletedAt),
        ),
      )
      .orderBy(asc(comments.createdAt));

    return Promise.all(
      replies.map((reply) => this.formatComment(reply, userId)),
    );
  }

  async createComment(
    dto: CreateCommentDto,
    authorId: number,
  ): Promise<CommentResponseDto> {
    if (
      !dto.content ||
      dto.content.trim().length < 2 ||
      dto.content.length > 1000
    ) {
      throw new BadRequestException(
        'Le commentaire doit contenir entre 2 et 1000 caractères',
      );
    }

    try {
      // Run moderation analysis
      let moderationResult;
      let commentStatus = 'published';

      try {
        moderationResult = await this.moderationService.analyzeComment(
          dto.content,
        );

        if (!moderationResult.approved && moderationResult.score >= 80) {
          throw new BadRequestException(
            `Ce commentaire ne respecte pas nos règles : ${moderationResult.reason || 'Contenu inapproprié'}`,
          );
        }

        if (
          !moderationResult.approved &&
          moderationResult.score >= 50 &&
          moderationResult.score < 80
        ) {
          commentStatus = 'pending_review';
        }
      } catch (moderationError) {
        // If moderation service fails, continue with published status
        console.warn('Moderation service failed:', moderationError);
        moderationResult = {
          approved: true,
          score: 0,
          reason: null,
          flags: [],
        };
      }

      const [newComment] = await db
        .insert(comments)
        .values({
          content: dto.content.trim(),
          authorId,
          targetId: dto.targetId,
          targetType: dto.targetType,
          parentId: dto.parentId || null,
          depth: dto.parentId ? 1 : 0,
          moderationScore: moderationResult?.score || null,
          status: commentStatus,
        })
        .returning();

      // Invalidate comment count cache
      const redis = require('../../config/redis.config').createRedisClient();
      await redis.del(`commentCount:${dto.targetType}:${dto.targetId}`);

      return this.formatComment(newComment, authorId);
    } catch (error) {
      console.error('[Comments] Error creating comment:', error);
      throw new InternalServerErrorException(
        `Failed to create comment: ${error.message}`,
      );
    }
  }

  async getModerationQueue() {
    try {
      const pendingComments = await db
        .select({
          id: comments.id,
          content: comments.content,
          authorId: comments.authorId,
          targetId: comments.targetId,
          targetType: comments.targetType,
          moderationScore: comments.moderationScore,
          status: comments.status,
          createdAt: comments.createdAt,
          author: {
            id: users.id,
            username: users.username,
            email: users.email,
          },
        })
        .from(comments)
        .leftJoin(users, eq(comments.authorId, users.id))
        .where(eq(comments.status, 'pending_review'))
        .orderBy(desc(comments.createdAt));

      return pendingComments;
    } catch (error) {
      console.error('[Comments] Error getting moderation queue:', error);
      throw new InternalServerErrorException(
        `Failed to get moderation queue: ${error.message}`,
      );
    }
  }

  async updateComment(
    commentId: number,
    dto: UpdateCommentDto,
    userId: number,
  ): Promise<CommentResponseDto> {
    if (
      !dto.content ||
      dto.content.trim().length < 2 ||
      dto.content.length > 1000
    ) {
      throw new BadRequestException(
        'Le commentaire doit contenir entre 2 et 1000 caractères',
      );
    }

    try {
      const comment = await db
        .select()
        .from(comments)
        .where(eq(comments.id, commentId))
        .limit(1);

      if (!comment.length) {
        throw new NotFoundException(`Commentaire #${commentId} non trouvé`);
      }

      const [updatedComment] = await db
        .update(comments)
        .set({
          content: dto.content.trim(),
          isEdited: true,
          updatedAt: new Date(),
        })
        .where(eq(comments.id, commentId))
        .returning();

      return this.formatComment(updatedComment, userId);
    } catch (error) {
      console.error('[Comments] Error updating comment:', error);
      throw new InternalServerErrorException(
        `Failed to update comment: ${error.message}`,
      );
    }
  }

  async deleteComment(commentId: number, userId: number): Promise<void> {
    try {
      const comment = await db
        .select()
        .from(comments)
        .where(eq(comments.id, commentId))
        .limit(1);

      if (!comment.length) {
        throw new NotFoundException(`Commentaire #${commentId} non trouvé`);
      }

      // Soft delete
      await db
        .update(comments)
        .set({
          deletedAt: new Date(),
          isDeleted: true,
        })
        .where(eq(comments.id, commentId));

      // Invalidate comment count cache
      const redis = require('../../config/redis.config').createRedisClient();
      await redis.del(
        `commentCount:${comment[0].targetType}:${comment[0].targetId}`,
      );
    } catch (error) {
      console.error('[Comments] Error deleting comment:', error);
      throw new InternalServerErrorException(
        `Failed to delete comment: ${error.message}`,
      );
    }
  }

  async likeComment(
    commentId: number,
    userId: number,
  ): Promise<{ liked: boolean; count: number }> {
    try {
      const comment = await db
        .select()
        .from(comments)
        .where(eq(comments.id, commentId))
        .limit(1);

      if (!comment.length) {
        throw new NotFoundException(`Commentaire #${commentId} non trouvé`);
      }

      // Check if already liked
      const existingLike = await db
        .select()
        .from(commentLikes)
        .where(
          and(
            eq(commentLikes.commentId, commentId),
            eq(commentLikes.userId, userId),
          ),
        )
        .limit(1);

      if (existingLike.length) {
        // Unlike
        await db
          .delete(commentLikes)
          .where(
            and(
              eq(commentLikes.commentId, commentId),
              eq(commentLikes.userId, userId),
            ),
          );

        const [updatedComment] = await db
          .update(comments)
          .set({
            likesCount: sql`${comments.likesCount} - 1`,
          })
          .where(eq(comments.id, commentId))
          .returning();

        return { liked: false, count: updatedComment.likesCount || 0 };
      } else {
        // Like
        await db.insert(commentLikes).values({
          commentId,
          userId,
        });

        const [updatedComment] = await db
          .update(comments)
          .set({
            likesCount: sql`${comments.likesCount} + 1`,
          })
          .where(eq(comments.id, commentId))
          .returning();

        return { liked: true, count: updatedComment.likesCount || 0 };
      }
    } catch (error) {
      console.error('[Comments] Error liking comment:', error);
      throw new InternalServerErrorException(
        `Failed to like comment: ${error.message}`,
      );
    }
  }

  async unlikeComment(
    commentId: number,
    userId: number,
  ): Promise<{ liked: boolean; count: number }> {
    return this.likeComment(commentId, userId); // The likeComment method handles both like/unlike
  }

  private async formatComment(
    comment: typeof comments.$inferSelect,
    userId?: number,
  ): Promise<CommentResponseDto> {
    try {
      let author:
        | {
            id: number;
            username: string;
            avatar?: string;
            score: number;
            badges: string[];
          }
        | undefined = undefined;

      try {
        const authorData = await db
          .select({
            id: users.id,
            username: users.username,
            avatar: users.avatar,
            score: users.reputation,
          })
          .from(users)
          .where(eq(users.id, comment.authorId))
          .limit(1);

        if (authorData.length) {
          author = {
            ...authorData[0],
            avatar: authorData[0].avatar || undefined,
            badges: [], // TODO: Implement badges logic
          };
        }
      } catch (err) {
        console.warn('[Comments] Error fetching author:', err);
      }

      // Check if user liked this comment
      let userLiked = false;
      if (userId) {
        try {
          const likeData = await db
            .select()
            .from(commentLikes)
            .where(
              and(
                eq(commentLikes.commentId, comment.id),
                eq(commentLikes.userId, userId),
              ),
            )
            .limit(1);
          userLiked = likeData.length > 0;
        } catch (err) {
          console.warn('[Comments] Error checking like status:', err);
        }
      }

      // Get pinned status
      let isPinned = false;
      try {
        const pinData = await db
          .select()
          .from(commentPins)
          .where(eq(commentPins.commentId, comment.id))
          .limit(1);
        isPinned = pinData.length > 0;
      } catch (err) {
        console.warn('[Comments] Error checking pin status:', err);
      }

      return {
        id: comment.id,
        content: comment.content,
        authorId: comment.authorId,
        targetId: comment.targetId || 0,
        targetType: comment.targetType || '',
        parentId: comment.parentId || undefined,
        depth: comment.depth,
        likesCount: comment.likesCount || 0,
        repliesCount: comment.repliesCount || 0,
        deletedAt: comment.deletedAt || undefined,
        createdAt: comment.createdAt,
        updatedAt: comment.updatedAt,
        isEdited: comment.isEdited,
        isDeleted: comment.isDeleted,
        userLiked,
        isPinned,
        author,
      };
    } catch (error) {
      console.error('[Comments] Error formatting comment:', error);
      throw new InternalServerErrorException(
        `Failed to format comment: ${error.message}`,
      );
    }
  }

  async pinComment(
    commentId: number,
    userId: number,
  ): Promise<{ pinned: boolean }> {
    try {
      const comment = await db
        .select()
        .from(comments)
        .where(eq(comments.id, commentId))
        .limit(1);

      if (!comment.length) {
        throw new NotFoundException(`Commentaire #${commentId} non trouvé`);
      }

      // Check if already pinned
      const existingPin = await db
        .select()
        .from(commentPins)
        .where(eq(commentPins.commentId, commentId))
        .limit(1);

      if (existingPin.length) {
        // Unpin
        await db
          .delete(commentPins)
          .where(eq(commentPins.commentId, commentId));
        return { pinned: false };
      } else {
        // Pin
        const pinData = {
          commentId: commentId,
          targetId: comment[0].targetId!,
          targetType: comment[0].targetType!,
          pinnedBy: userId,
        };
        await db.insert(commentPins).values(pinData as any);
        return { pinned: true };
      }
    } catch (error) {
      console.error('[Comments] Error pinning comment:', error);
      throw new InternalServerErrorException(
        `Failed to pin comment: ${error.message}`,
      );
    }
  }

  async unpinComment(
    commentId: number,
    userId: number,
  ): Promise<{ pinned: boolean }> {
    try {
      const comment = await db
        .select()
        .from(comments)
        .where(eq(comments.id, commentId))
        .limit(1);

      if (!comment.length) {
        throw new NotFoundException(`Commentaire #${commentId} non trouvé`);
      }

      await db.delete(commentPins).where(eq(commentPins.commentId, commentId));

      return { pinned: false };
    } catch (error) {
      console.error('[Comments] Error unpinning comment:', error);
      throw new InternalServerErrorException(
        `Failed to unpin comment: ${error.message}`,
      );
    }
  }
}
