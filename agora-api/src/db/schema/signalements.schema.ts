import {
  pgTable,
  serial,
  varchar,
  text,
  timestamp,
  integer,
  pgEnum,
} from 'drizzle-orm/pg-core';
import { users } from './users.schema';

export const signalementStatusEnum = pgEnum('signalement_status', [
  'pending',
  'reviewed',
  'resolved',
  'rejected',
]);
export const signalementTypeEnum = pgEnum('signalement_type', [
  'article',
  'comment',
  'user',
  'annonce',
  'debate',
]);

export const signalements = pgTable('signalements', {
  id: serial('id').primaryKey(),
  type: signalementTypeEnum('type').notNull(),
  targetId: integer('target_id').notNull(),
  reason: text('reason').notNull(),
  description: text('description'),
  reporterId: integer('reporter_id')
    .references(() => users.id)
    .notNull(),
  status: signalementStatusEnum('status').default('pending').notNull(),
  reviewedBy: integer('reviewed_by').references(() => users.id),
  reviewedAt: timestamp('reviewed_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type Signalement = typeof signalements.$inferSelect;
export type NewSignalement = typeof signalements.$inferInsert;
