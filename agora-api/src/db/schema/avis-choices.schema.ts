import {
  pgTable,
  serial,
  integer,
  text,
  timestamp,
  index,
} from 'drizzle-orm/pg-core';
import { articles } from './articles.schema';

export const avisChoices = pgTable(
  'avis_choices',
  {
    id: serial('id').primaryKey(),
    articleId: integer('article_id')
      .references(() => articles.id, { onDelete: 'cascade' })
      .notNull(),
    label: text('label').notNull(),
    emoji: text('emoji').notNull(),
    color: text('color').notNull(),
    votesCount: integer('votes_count').default(0).notNull(),
    order: integer('order').default(0).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => ({
    articleIdIdx: index('avis_choices_article_id_idx').on(table.articleId),
  }),
);

export type AvisChoice = typeof avisChoices.$inferSelect;
export type NewAvisChoice = typeof avisChoices.$inferInsert;
