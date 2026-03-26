import {
  pgTable,
  serial,
  integer,
  text,
  timestamp,
  boolean,
  index,
  varchar,
} from 'drizzle-orm/pg-core';
import { users } from './users.schema';
import { articles } from './articles.schema';

export const comments = pgTable(
  'comments',
  {
    id: serial('id').primaryKey(),
    content: text('content').notNull(),
    authorId: integer('author_id')
      .references(() => users.id)
      .notNull(),
    articleId: integer('article_id').references(() => articles.id),
    // New fields for generic content support
    targetId: integer('target_id'),
    targetType: text('target_type'), // 'article' | 'annonce' | 'debat' | 'avis'
    // Original structure
    parentId: integer('parent_id'),
    isEdited: boolean('is_edited').default(false).notNull(),
    isDeleted: boolean('is_deleted').default(false).notNull(),
    // New fields for replies system
    depth: integer('depth').default(0).notNull(), // 0 = root, 1 = reply
    likesCount: integer('likes_count').default(0).notNull(),
    repliesCount: integer('replies_count').default(0).notNull(),
    edited: boolean('edited').default(false).notNull(),
    editedAt: timestamp('edited_at'),
    deletedAt: timestamp('deleted_at'), // NULL = not deleted (soft delete)
    moderationScore: integer('moderation_score'),
    status: varchar('status', { length: 20 }).default('published'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    targetIdTypeIdx: index('comments_target_id_type_idx').on(
      table.targetId,
      table.targetType,
    ),
    parentIdIdx: index('comments_parent_id_idx').on(table.parentId),
    authorIdIdx: index('comments_author_id_idx').on(table.authorId),
  }),
);

export type Comment = typeof comments.$inferSelect;
export type NewComment = typeof comments.$inferInsert;
