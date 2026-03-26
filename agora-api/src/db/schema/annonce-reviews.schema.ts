import {
  pgTable,
  serial,
  integer,
  text,
  timestamp,
  unique,
} from 'drizzle-orm/pg-core';
import { annonces } from './annonces.schema';
import { users } from './users.schema';

export const annonceReviews = pgTable(
  'annonce_reviews',
  {
    id: serial('id').primaryKey(),
    annonceId: integer('annonce_id')
      .references(() => annonces.id)
      .notNull(),
    reviewerId: integer('reviewer_id')
      .references(() => users.id)
      .notNull(),
    rating: integer('rating').notNull(),
    comment: text('comment'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    unique('annonce_reviews_annonce_reviewer_unique').on(
      table.annonceId,
      table.reviewerId,
    ),
  ],
);

export type AnnonceReview = typeof annonceReviews.$inferSelect;
export type NewAnnonceReview = typeof annonceReviews.$inferInsert;
