import { pgTable, serial, integer, timestamp } from 'drizzle-orm/pg-core';
import { users } from './users.schema';

export const followers = pgTable('followers', {
  id: serial('id').primaryKey(),
  followerId: integer('follower_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  followingId: integer('following_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type Follower = typeof followers.$inferSelect;
export type NewFollower = typeof followers.$inferInsert;
