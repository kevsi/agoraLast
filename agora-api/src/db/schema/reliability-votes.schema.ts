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

export const reliabilityVoteTypeEnum = pgEnum('reliability_vote_type', [
  'fiable',
  'douteux',
  'faux',
]);

export const reliabilityVotes = pgTable(
  'reliability_votes',
  {
    id: serial('id').primaryKey(),
    articleId: integer('article_id')
      .references(() => articles.id)
      .notNull(),
    userId: integer('user_id')
      .references(() => users.id)
      .notNull(),
    vote: reliabilityVoteTypeEnum('vote').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    unique('reliability_votes_article_user_unique').on(
      table.articleId,
      table.userId,
    ),
  ],
);

export type ReliabilityVote = typeof reliabilityVotes.$inferSelect;
export type NewReliabilityVote = typeof reliabilityVotes.$inferInsert;
