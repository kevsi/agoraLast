import {
  BadRequestException,
  Injectable,
  NotFoundException,
  ForbiddenException,
  InternalServerErrorException,
} from '@nestjs/common';
import { db } from '../../db';
import { comments, commentLikes, users, articles, commentPins } from '../../db/schema';
import { eq, and, or, isNull, desc, asc, isNotNull } from 'drizzle-orm';
import { CreateCommentDto, UpdateCommentDto, CommentResponseDto } from './dto/create-comment.dto';
import { NotificationsService } from '../notifications/notifications.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class CommentsService {
  constructor(
    private notificationsService: NotificationsService,
    private usersService: UsersService,
  ) {}

  async getComments(
    targetId: number,
    targetType: string,
    page: number = 1,
    limit: number = 10,
    userId?: number,
  ): Promise<{ data: CommentResponseDto[]; total: number; page: number; totalPages: number }> {
    try {
      console.log(`[Comments] getComments called: targetId=${targetId}, targetType=${targetType}, page=${page}, limit=${limit}`);
      
      const offset = (page - 1) * limit;

      // Get root comments (depth = 0, parentId = null)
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
      const countResult = await db
        .select()
        .from(comments)
        .where(
          and(
            eq(comments.targetId, targetId),
            eq(comments.targetType, targetType),
            eq(comments.depth, 0),
            isNull(comments.deletedAt),
          ),
        );

      const total = countResult.length;
      const totalPages = Math.ceil(total / limit);

      console.log(`[Comments] Found ${rootComments.length} comments, total: ${total}`);

      // Format comments with author data and userLiked status
      const formattedComments = await Promise.all(
        rootComments.map((comment) => this.formatComment(comment, userId)),
      );

      console.log(`[Comments] Successfully formatted ${formattedComments.length} comments`);

      return {
        data: formattedComments,
        total,
        page,
        totalPages,
      };
    } catch (error) {
      console.error('[Comments] Error in getComments:', error);
      throw new InternalServerErrorException(`Failed to fetch comments: ${error.message}`);
    }
  }

  async getReplies(commentId: number, userId?: number): Promise<CommentResponseDto[]> {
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

    return Promise.all(replies.map((reply) => this.formatComment(reply, userId)));
  }

  async createComment(
    dto: CreateCommentDto,
    authorId: number,
  ): Promise<CommentResponseDto> {
    // Validate content
    if (!dto.content || dto.content.trim().length < 2 || dto.content.length > 1000) {
      throw new BadRequestException('Le commentaire doit entre 2 et 1000 caractères');
    }

    // Check if target exists
    if (dto.targetType === 'article') {
      const article = await db
        .select()
        .from(articles)
        .where(eq(articles.id, dto.targetId))
        .limit(1);
      if (!article.length) {
        throw new BadRequestException(`Article #${dto.targetId} non trouvé`);
      }
    }
    // TODO: Vérifier annonce, débat, avis pour les autres targetTypes

    let depth = 0;
    let parentId: number | null = null;

    // If it's a reply, verify parent exists
    if (dto.parentId) {
      const parent = await db
        .select()
        .from(comments)
        .where(eq(comments.id, dto.parentId))
        .limit(1);

      if (!parent.length) {
        throw new BadRequestException(`Commentaire parent #${dto.parentId} non trouvé`);
      }

      // Ensure we can't reply to a reply (max depth 1)
      if (parent[0].depth !== 0) {
        throw new BadRequestException('Impossible de répondre à une réponse');
      }

      depth = 1;
      parentId = dto.parentId;
    }

    // Create comment
    const now = new Date();
    try {
      const newComment = await db
        .insert(comments)
        .values({
          content: dto.content,
          authorId,
          targetId: dto.targetId,
          targetType: dto.targetType,
          parentId: parentId || null,
          depth,
          likesCount: 0,
          repliesCount: 0,
          edited: false,
          createdAt: now,
          updatedAt: now,
          deletedAt: null,
        })
        .returning();

      if (!newComment || !newComment[0]) {
        throw new InternalServerErrorException('Failed to create comment');
      }

      const created = newComment[0];

      // Increment parent replies count if it's a reply
      if (parentId) {
        const parent = await db.select().from(comments).where(eq(comments.id, parentId)).limit(1);
        if (parent.length) {
          await db
            .update(comments)
            .set({ repliesCount: parent[0].repliesCount + 1 })
            .where(eq(comments.id, parentId));
        }
      }

      // Give author +1 reputation point
      try {
        await this.usersService.updateReputation(authorId, 1);
      } catch (err) {
        console.error('[Comments] Error updating reputation:', err);
      }

      // Send notification to content author (targetType)
      try {
        if (dto.targetType === 'article') {
          const article = await db
            .select()
            .from(articles)
            .where(eq(articles.id, dto.targetId))
            .limit(1);
          if (article.length) {
            const contentAuthorId = article[0].authorId;
            if (contentAuthorId && contentAuthorId !== authorId) {
              // Notify content author
              await this.notificationsService.create({
                userId: contentAuthorId,
                type: 'comment',
                title: 'Nouveau commentaire',
                message: `Quelqu'un a commenté votre article`,
                relatedId: created.id,
                relatedType: 'comment',
              });
            }
          }
        }
      } catch (err) {
        console.error('[Comments] Error sending notification:', err);
      }

      // Notify parent comment author if reply
      if (parentId) {
        try {
          const parent = await db
            .select()
            .from(comments)
            .where(eq(comments.id, parentId))
            .limit(1);
          if (parent.length && parent[0].authorId !== authorId) {
            // Get replying user name
            const user = await db
              .select()
              .from(users)
              .where(eq(users.id, authorId))
              .limit(1);
            const username = user.length ? user[0].username : 'Utilisateur';

            await this.notificationsService.create({
              userId: parent[0].authorId,
              type: 'reply',
              title: 'Nouvelle réponse',
              message: `@${username} a répondu à votre commentaire`,
              relatedId: created.id,
              relatedType: 'comment',
            });
          }
        } catch (err) {
          console.error('[Comments] Error sending reply notification:', err);
        }
      }

      return this.formatComment(created, authorId);
    } catch (error) {
      console.error('[Comments] Error creating comment:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(`Failed to create comment: ${error.message}`);
    }
  }

  async updateComment(
    commentId: number,
    dto: UpdateCommentDto,
    userId: number,
  ): Promise<CommentResponseDto> {
    // Fetch comment
    const comment = await db
      .select()
      .from(comments)
      .where(eq(comments.id, commentId))
      .limit(1);

    if (!comment.length) {
      throw new NotFoundException(`Commentaire #${commentId} non trouvé`);
    }

    const existing = comment[0];

    // Check ownership (only author or admin can edit)
    if (existing.authorId !== userId) {
      throw new ForbiddenException('Seul l\'auteur peut modifier ce commentaire');
    }

    // Check if more than 24h old (soft rule for admins)
    const now = Date.now();
    const commentAge = now - existing.createdAt!.getTime();
    const twentyFourHours = 24 * 60 * 60 * 1000;
    // For now allow any edit - in future add admin bypass

    if (!dto.content || dto.content.trim().length < 2 || dto.content.length > 1000) {
      throw new BadRequestException('Le commentaire doit entre 2 et 1000 caractères');
    }

    const updated = await db
      .update(comments)
      .set({
        content: dto.content,
        edited: true,
        editedAt: new Date(),
      })
      .where(eq(comments.id, commentId))
      .returning();

    return this.formatComment(updated[0], userId);
  }

  async deleteComment(commentId: number, userId: number): Promise<void> {
    // Fetch comment
    const comment = await db
      .select()
      .from(comments)
      .where(eq(comments.id, commentId))
      .limit(1);

    if (!comment.length) {
      throw new NotFoundException(`Commentaire #${commentId} non trouvé`);
    }

    const existing = comment[0];

    // Check ownership
    if (existing.authorId !== userId) {
      // TODO: Check if admin
      throw new ForbiddenException('Seul l\'auteur peut supprimer ce commentaire');
    }

    // Soft delete
    await db
      .update(comments)
      .set({ deletedAt: new Date() })
      .where(eq(comments.id, commentId));

    // Decrement parent's replies count if this is a reply
    if (existing.parentId) {
      const parent = await db
        .select()
        .from(comments)
        .where(eq(comments.id, existing.parentId))
        .limit(1);

      if (parent.length) {
        const newCount = Math.max(0, parent[0].repliesCount - 1);
        await db
          .update(comments)
          .set({ repliesCount: newCount })
          .where(eq(comments.id, existing.parentId));
      }
    }
  }

  async likeComment(commentId: number, userId: number): Promise<{ liked: boolean; count: number }> {
    // Check comment exists and is not deleted
    const comment = await db
      .select()
      .from(comments)
      .where(eq(comments.id, commentId))
      .limit(1);

    if (!comment.length) {
      throw new NotFoundException(`Commentaire #${commentId} non trouvé`);
    }

    if (comment[0].deletedAt) {
      throw new BadRequestException('Impossible de liker un commentaire supprimé');
    }

    // Check if already liked
    const existing = await db
      .select()
      .from(commentLikes)
      .where(and(eq(commentLikes.commentId, commentId), eq(commentLikes.userId, userId)))
      .limit(1);

    if (existing.length) {
      throw new BadRequestException('Vous avez déjà liké ce commentaire');
    }

    // Add like
    await db.insert(commentLikes).values({
      commentId,
      userId,
      createdAt: new Date(),
    });

    // Increment like count
    const updated = await db
      .update(comments)
      .set({ likesCount: comment[0].likesCount + 1 })
      .where(eq(comments.id, commentId))
      .returning();

    // Give +3 reputation to comment author
    try {
      await this.usersService.updateReputation(comment[0].authorId, 3);
    } catch (err) {
      console.error('[Comments] Error updating like reputation:', err);
    }

    return {
      liked: true,
      count: updated[0].likesCount,
    };
  }

  async unlikeComment(commentId: number, userId: number): Promise<{ liked: boolean; count: number }> {
    // Check comment exists
    const comment = await db
      .select()
      .from(comments)
      .where(eq(comments.id, commentId))
      .limit(1);

    if (!comment.length) {
      throw new NotFoundException(`Commentaire #${commentId} non trouvé`);
    }

    // Remove like
    const deleted = await db
      .delete(commentLikes)
      .where(and(eq(commentLikes.commentId, commentId), eq(commentLikes.userId, userId)))
      .returning();

    if (!deleted.length) {
      throw new BadRequestException('Vous n\'avez pas liké ce commentaire');
    }

    // Decrement like count
    const updated = await db
      .update(comments)
      .set({ likesCount: Math.max(0, comment[0].likesCount - 1) })
      .where(eq(comments.id, commentId))
      .returning();

    // Subtract -3 reputation from comment author
    try {
      await this.usersService.updateReputation(comment[0].authorId, -3);
    } catch (err) {
      console.error('[Comments] Error updating unlike reputation:', err);
    }

    return {
      liked: false,
      count: updated[0].likesCount,
    };
  }

  // Helper methods
  private async formatComment(
    comment: typeof comments.$inferSelect,
    userId?: number,
  ): Promise<CommentResponseDto> {
    try {
      // Fetch author data
      let author: {
        id: number;
        username: string;
        avatar?: string;
        score: number;
        badges: string[];
      } | undefined = undefined;
      
      try {
        const authorData = await db
          .select()
          .from(users)
          .where(eq(users.id, comment.authorId))
          .limit(1);

        if (authorData.length) {
          const u = authorData[0];
          author = {
            id: u.id,
            username: u.username,
            avatar: u.avatar || undefined,
            score: u.score || 0,
            badges: (u.badges as string[]) || [],
          };
        }
      } catch (err) {
        console.error(`[Comments] Error fetching author ${comment.authorId}:`, err);
      }

      // Check if current user liked this comment
      let userLiked = false;
      if (userId) {
        try {
          const like = await db
            .select()
            .from(commentLikes)
            .where(and(eq(commentLikes.commentId, comment.id), eq(commentLikes.userId, userId)))
            .limit(1);
          userLiked = like.length > 0;
        } catch (err) {
          console.error(`[Comments] Error checking likes for comment ${comment.id}:`, err);
        }
      }

      // Check if deleted
      let content = comment.content;
      if (comment.deletedAt) {
        content = '[Commentaire supprimé]';
      }

      return {
        id: comment.id,
        content,
        authorId: comment.authorId,
        author,
        targetId: comment.targetId ?? 0,
        targetType: comment.targetType ?? '',
        parentId: comment.parentId || undefined,
        depth: comment.depth,
        likesCount: comment.likesCount,
        repliesCount: comment.repliesCount,
        userLiked,
        edited: comment.edited,
        editedAt: comment.editedAt || undefined,
        createdAt: comment.createdAt!,
        deletedAt: comment.deletedAt || undefined,
      };
    } catch (error) {
      console.error('[Comments] Error in formatComment:', error);
      throw new InternalServerErrorException(`Failed to format comment: ${error.message}`);
    }
  }

  async pinComment(commentId: number, userId: number): Promise<{ pinned: boolean }> {
    try {
      // Fetch comment and verify it exists
      const comment = await db.select()
        .from(comments)
        .where(eq(comments.id, commentId))
        .limit(1);

      if (!comment.length) {
        throw new NotFoundException(`Commentaire #${commentId} non trouvé`);
      }

      const commentData = comment[0];

      // Fetch the original content to verify authorization
      if (commentData.targetType === 'article') {
        const article = await db.select()
          .from(articles)
          .where(eq(articles.id, commentData.targetId!))
          .limit(1);

        if (!article.length) {
          throw new NotFoundException(`Article #${commentData.targetId} non trouvé`);
        }

        // Only article author, admin, or moderators can pin
        if (article[0].authorId !== userId) {
          // TODO: Check if user is admin/moderator
          throw new ForbiddenException('Seul l\'auteur de l\'article peut épingler des commentaires');
        }
      }

      // Remove any existing pinned comment for this target
      await db.delete(commentPins)
        .where(
          and(
            eq(commentPins.targetId, commentData.targetId!),
            eq(commentPins.targetType, commentData.targetType!)
          )
        );

      // Pin this comment
      await db.insert(commentPins)
        .values({
          commentId,
          targetId: commentData.targetId!,
          targetType: commentData.targetType!,
          pinnedBy: userId,
          createdAt: new Date(),
        });

      console.log(`[Comments] Comment #${commentId} pinned by user #${userId}`);
      return { pinned: true };
    } catch (error) {
      console.error('[Comments] Error pinning comment:', error);
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }
      throw new InternalServerErrorException(`Failed to pin comment: ${error.message}`);
    }
  }

  async unpinComment(commentId: number, userId: number): Promise<{ pinned: boolean }> {
    try {
      // Fetch comment
      const comment = await db.select()
        .from(comments)
        .where(eq(comments.id, commentId))
        .limit(1);

      if (!comment.length) {
        throw new NotFoundException(`Commentaire #${commentId} non trouvé`);
      }

      const commentData = comment[0];

      // Verify authorization (same as pinComment)
      if (commentData.targetType === 'article') {
        const article = await db.select()
          .from(articles)
          .where(eq(articles.id, commentData.targetId!))
          .limit(1);

        if (!article.length) {
          throw new NotFoundException(`Article #${commentData.targetId} non trouvé`);
        }

        if (article[0].authorId !== userId) {
          throw new ForbiddenException('Seul l\'auteur de l\'article peut désépingler des commentaires');
        }
      }

      // Remove the pin
      await db.delete(commentPins)
        .where(eq(commentPins.commentId, commentId));

      console.log(`[Comments] Comment #${commentId} unpinned by user #${userId}`);
      return { pinned: false };
    } catch (error) {
      console.error('[Comments] Error unpinning comment:', error);
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }
      throw new InternalServerErrorException(`Failed to unpin comment: ${error.message}`);
    }
  }
}
