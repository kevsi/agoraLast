import { pgTable, serial, integer, varchar } from 'drizzle-orm/pg-core';
import { articles } from './articles.schema';

export const tags = pgTable('tags', {
  id: serial('id').primaryKey(),
  articleId: integer('article_id')
    .references(() => articles.id, { onDelete: 'cascade' })
    .notNull(),
  name: varchar('name', { length: 50 }).notNull(),
});

export type Tag = typeof tags.$inferSelect;
export type NewTag = typeof tags.$inferInsert;
