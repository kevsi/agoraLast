import {
  pgTable,
  serial,
  integer,
  pgEnum,
  timestamp,
  unique,
} from 'drizzle-orm/pg-core';
import { articles } from './articles.schema';
import { users } from './users.schema';

export const emotionalReactionTypeEnum = pgEnum('emotional_reaction_type', [
  'mindblown',
  'hot',
  'skeptical',
  'confused',
]);

export const emotionalReactions = pgTable(
  'emotional_reactions',
  {
    id: serial('id').primaryKey(),
    articleId: integer('article_id')
      .references(() => articles.id)
      .notNull(),
    userId: integer('user_id')
      .references(() => users.id)
      .notNull(),
    reactionType: emotionalReactionTypeEnum('reaction_type').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    unique('emotional_reactions_article_user_unique').on(
      table.articleId,
      table.userId,
    ),
  ],
);

export type EmotionalReaction = typeof emotionalReactions.$inferSelect;
export type NewEmotionalReaction = typeof emotionalReactions.$inferInsert;
