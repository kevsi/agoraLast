import {
  pgTable,
  serial,
  integer,
  timestamp,
  unique,
} from 'drizzle-orm/pg-core';
import { articles } from './articles.schema';
import { users } from './users.schema';
import { difficultyLevelEnum } from './articles.schema';

export const difficultyVotes = pgTable(
  'difficulty_votes',
  {
    id: serial('id').primaryKey(),
    articleId: integer('article_id')
      .references(() => articles.id)
      .notNull(),
    userId: integer('user_id')
      .references(() => users.id)
      .notNull(),
    level: difficultyLevelEnum('level').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    unique('difficulty_votes_article_user_unique').on(
      table.articleId,
      table.userId,
    ),
  ],
);

export type DifficultyVote = typeof difficultyVotes.$inferSelect;
export type NewDifficultyVote = typeof difficultyVotes.$inferInsert;
