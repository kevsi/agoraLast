import {
  pgTable,
  serial,
  integer,
  varchar,
  timestamp,
  unique,
} from 'drizzle-orm/pg-core';
import { articles } from './articles.schema';
import { users } from './users.schema';

export const verdictVotes = pgTable(
  'verdict_votes',
  {
    id: serial('id').primaryKey(),
    articleId: integer('article_id')
      .references(() => articles.id)
      .notNull(),
    userId: integer('user_id')
      .references(() => users.id)
      .notNull(),
    choice: varchar('choice', { length: 50 }).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    unique('verdict_votes_article_user_unique').on(
      table.articleId,
      table.userId,
    ),
  ],
);

export type VerdictVote = typeof verdictVotes.$inferSelect;
export type NewVerdictVote = typeof verdictVotes.$inferInsert;
