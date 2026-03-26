import {
  pgTable,
  serial,
  varchar,
  integer,
  timestamp,
  pgEnum,
} from 'drizzle-orm/pg-core';
import { users } from './users.schema';

export const reactionTypeEnum = pgEnum('reaction_type', [
  'like',
  'love',
  'haha',
  'wow',
  'sad',
  'angry',
]);

export const reactions = pgTable('reactions', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  targetId: integer('target_id').notNull(),
  targetType: varchar('target_type', { length: 50 }).notNull(),
  reactionType: reactionTypeEnum('reaction_type').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type Reaction = typeof reactions.$inferSelect;
export type NewReaction = typeof reactions.$inferInsert;
