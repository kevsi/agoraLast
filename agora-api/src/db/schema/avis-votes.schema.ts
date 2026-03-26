import {
  pgTable,
  serial,
  integer,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { articles } from './articles.schema';
import { avisChoices } from './avis-choices.schema';
import { users } from './users.schema';

export const avisVotes = pgTable(
  'avis_votes',
  {
    id: serial('id').primaryKey(),
    articleId: integer('article_id')
      .references(() => articles.id, { onDelete: 'cascade' })
      .notNull(),
    choiceId: integer('choice_id')
      .references(() => avisChoices.id, { onDelete: 'cascade' })
      .notNull(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => ({
    uniqueConstraint: uniqueIndex('avis_votes_unique_idx').on(
      table.articleId,
      table.userId,
    ),
  }),
);

export type AvisVote = typeof avisVotes.$inferSelect;
export type NewAvisVote = typeof avisVotes.$inferInsert;
