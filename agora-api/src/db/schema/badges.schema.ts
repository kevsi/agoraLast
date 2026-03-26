import {
  pgTable,
  serial,
  integer,
  text,
  timestamp,
  boolean,
} from 'drizzle-orm/pg-core';
import { users } from './users.schema';

export const badges = pgTable('badges', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  icon: text('icon').notNull(),
  requirement: text('requirement').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const userBadges = pgTable('user_badges', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  badgeId: integer('badge_id')
    .references(() => badges.id, { onDelete: 'cascade' })
    .notNull(),
  earnedAt: timestamp('earned_at').defaultNow().notNull(),
  progress: integer('progress').default(100).notNull(), // Percentage of completion
});

export type Badge = typeof badges.$inferSelect;
export type NewBadge = typeof badges.$inferInsert;
export type UserBadge = typeof userBadges.$inferSelect;
export type NewUserBadge = typeof userBadges.$inferInsert;
