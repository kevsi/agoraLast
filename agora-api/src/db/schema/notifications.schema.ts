import {
  pgTable,
  serial,
  varchar,
  text,
  timestamp,
  integer,
  boolean,
  pgEnum,
} from 'drizzle-orm/pg-core';
import { users } from './users.schema';

export const notificationTypeEnum = pgEnum('notification_type', [
  'comment',
  'reply',
  'vote',
  'reaction',
  'mention',
  'follow',
  'signalement',
  'system',
]);
export const notificationStatusEnum = pgEnum('notification_status', [
  'unread',
  'read',
]);

export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  type: notificationTypeEnum('type').notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  message: text('message').notNull(),
  link: varchar('link', { length: 500 }),
  targetId: integer('target_id'),
  targetType: varchar('target_type', { length: 50 }),
  status: notificationStatusEnum('status').default('unread').notNull(),
  isDeleted: boolean('is_deleted').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type NewNotification = typeof notifications.$inferInsert;
