import { Injectable, NotFoundException } from '@nestjs/common';
import { db } from '../../db';
import { notifications } from '../../db/schema';
import { eq, desc, and, sql } from 'drizzle-orm';

@Injectable()
export class NotificationsService {
  async findByUser(userId: number, page = 1, limit = 10) {
    const offset = (page - 1) * limit;

    // Get the data
    const all = await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(limit)
      .offset(offset);

    // Get total count for proper pagination
    const [{ total }] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(notifications)
      .where(eq(notifications.userId, userId));

    return {
      data: all,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /** Une notification n'est lisible que par son destinataire. */
  async findOneForUser(id: number, userId: number) {
    const notification = await db
      .select()
      .from(notifications)
      .where(and(eq(notifications.id, id), eq(notifications.userId, userId)))
      .limit(1);
    if (!notification.length)
      throw new NotFoundException(`Notification with ID ${id} not found`);
    return notification[0];
  }

  async create(data: {
    userId: number;
    type:
      | 'comment'
      | 'reply'
      | 'vote'
      | 'reaction'
      | 'mention'
      | 'follow'
      | 'signalement'
      | 'system';
    title: string;
    message: string;
    link?: string;
    relatedId?: number;
    relatedType?: string;
  }) {
    const created = await db
      .insert(notifications)
      .values({
        userId: data.userId,
        type: data.type as any,
        title: data.title,
        message: data.message,
        link: data.link,
        targetId: data.relatedId,
        targetType: data.relatedType,
        status: 'unread',
        createdAt: new Date(),
      })
      .returning();
    return created[0];
  }

  async markAsRead(id: number, userId: number) {
    const updated = await db
      .update(notifications)
      .set({ status: 'read' as any })
      .where(and(eq(notifications.id, id), eq(notifications.userId, userId)))
      .returning();
    if (!updated.length)
      throw new NotFoundException(`Notification with ID ${id} not found`);
    return updated[0];
  }

  async markAllAsRead(userId: number) {
    return db
      .update(notifications)
      .set({ status: 'read' as any })
      .where(eq(notifications.userId, userId))
      .returning();
  }
}
