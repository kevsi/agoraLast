import {
  pgTable,
  serial,
  integer,
  timestamp,
  unique,
} from 'drizzle-orm/pg-core';
import { dossiers } from './dossiers.schema';
import { articles } from './articles.schema';

export const dossierArticles = pgTable(
  'dossier_articles',
  {
    id: serial('id').primaryKey(),
    dossierId: integer('dossier_id')
      .references(() => dossiers.id)
      .notNull(),
    articleId: integer('article_id')
      .references(() => articles.id)
      .notNull(),
    order: integer('order').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    unique('dossier_articles_dossier_article_unique').on(
      table.dossierId,
      table.articleId,
    ),
  ],
);

export type DossierArticle = typeof dossierArticles.$inferSelect;
export type NewDossierArticle = typeof dossierArticles.$inferInsert;
