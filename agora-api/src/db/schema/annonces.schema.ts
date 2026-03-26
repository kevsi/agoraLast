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

export const annonceStatusEnum = pgEnum('annonce_status', [
  'active',
  'expired',
  'sold',
]);
export const annonceCategoryEnum = pgEnum('annonce_category', [
  'sale',
  'rent',
  'job',
  'event',
  'other',
]);

export const annonces = pgTable('annonces', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description').notNull(),
  price: varchar('price', { length: 50 }),
  category: annonceCategoryEnum('category').notNull(),
  status: annonceStatusEnum('status').default('active').notNull(),
  authorId: integer('author_id')
    .references(() => users.id)
    .notNull(),
  contactEmail: varchar('contact_email', { length: 255 }),
  contactPhone: varchar('contact_phone', { length: 20 }),
  location: varchar('location', { length: 100 }),
  images: text('images').array(),
  sharesCount: integer('shares_count').default(0).notNull(),
  // #26 Advertiser reputation
  reputationScore: integer('reputation_score').default(0).notNull(),
  totalReviews: integer('total_reviews').default(0).notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  expiresAt: timestamp('expires_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export type Annonce = typeof annonces.$inferSelect;
export type NewAnnonce = typeof annonces.$inferInsert;
