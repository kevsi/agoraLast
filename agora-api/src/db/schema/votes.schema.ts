import {
  pgTable,
  serial,
  varchar,
  integer,
  timestamp,
  pgEnum,
} from 'drizzle-orm/pg-core';
import { users } from './users.schema';

export const voteTypeEnum = pgEnum('vote_type', ['up', 'down']);

export const votes = pgTable('votes', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  targetId: integer('target_id').notNull(),
  targetType: varchar('target_type', { length: 50 }).notNull(),
  voteType: voteTypeEnum('vote_type').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type Vote = typeof votes.$inferSelect;
export type NewVote = typeof votes.$inferInsert;
