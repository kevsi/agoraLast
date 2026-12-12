import {
  pgTable,
  serial,
  varchar,
  text,
  timestamp,
  integer,
  boolean,
  pgEnum,
} from 'drizzle-orm/pg-core';
import { users } from './users.schema';

export const debateStatusEnum = pgEnum('debate_status', [
  'open',
  'closed',
  'archived',
]);
export const argumentSideEnum = pgEnum('argument_side', ['pour', 'contre']);

/**
 * Taxonomie attendue par le front (/forum/arenes, /forum/chaos-board,
 * /forum/discussions, /forum/hall-of-fame filtrent dessus). Absente de la
 * table jusqu'au 2026-12-12 : les sous-pages forum restaient vides pour
 * toujours, quel que soit le contenu (constat d'audit).
 */
export const debateCategoryEnum = pgEnum('debate_category', [
  'arenes',
  'chaos-board',
  'discussions',
  'hall-of-fame',
]);

export const debates = pgTable('debates', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  status: debateStatusEnum('status').default('open').notNull(),
  category: debateCategoryEnum('category').default('discussions').notNull(),
  authorId: integer('author_id')
    .references(() => users.id)
    .notNull(),
  viewCount: integer('view_count').default(0).notNull(),
  sharesCount: integer('shares_count').default(0).notNull(),
  pourCount: integer('pour_count').default(0).notNull(),
  contreCount: integer('contre_count').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  closedAt: timestamp('closed_at'),
});

export const debateArguments = pgTable('arguments', {
  id: serial('id').primaryKey(),
  content: text('content').notNull(),
  side: argumentSideEnum('side').notNull(),
  debateId: integer('debate_id')
    .references(() => debates.id)
    .notNull(),
  authorId: integer('author_id')
    .references(() => users.id)
    .notNull(),
  isDeleted: boolean('is_deleted').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export type Debate = typeof debates.$inferSelect;
export type NewDebate = typeof debates.$inferInsert;
export type Argument = typeof debateArguments.$inferSelect;
export type NewArgument = typeof debateArguments.$inferInsert;
