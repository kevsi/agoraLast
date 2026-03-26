import {
  pgTable,
  serial,
  varchar,
  integer,
  timestamp,
} from 'drizzle-orm/pg-core';

export const hallOfFameArchives = pgTable('hall_of_fame_archives', {
  id: serial('id').primaryKey(),
  category: varchar('category', { length: 50 }).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  targetId: integer('target_id').notNull(),
  targetType: varchar('target_type', { length: 50 }).notNull(),
  score: integer('score').notNull(),
  period: varchar('period', { length: 50 }).notNull(),
  rank: integer('rank').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type HallOfFameArchive = typeof hallOfFameArchives.$inferSelect;
export type NewHallOfFameArchive = typeof hallOfFameArchives.$inferInsert;
