import {
  pgTable,
  serial,
  integer,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { comments } from './comments.schema';
import { users } from './users.schema';

export const commentPins = pgTable(
  'comment_pins',
  {
    id: serial('id').primaryKey(),
    commentId: integer('comment_id')
      .references(() => comments.id, { onDelete: 'cascade' })
      .notNull(),
    targetId: integer('target_id').notNull(),
    targetType: text('target_type').notNull(), // 'article' | 'annonce' | 'debat' | 'avis'
    pinnedBy: integer('pinned_by')
      .references(() => users.id)
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => ({
    uniqueConstraint: uniqueIndex('comment_pins_target_unique_idx').on(
      table.targetId,
      table.targetType,
    ),
  }),
);

export type CommentPin = typeof commentPins.$inferSelect;
export type NewCommentPin = typeof commentPins.$inferInsert;
