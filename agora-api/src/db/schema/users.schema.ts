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
import { sql } from 'drizzle-orm';

export const roleEnum = pgEnum('role', ['user', 'moderator', 'admin']);
export const newsletterFrequencyEnum = pgEnum('newsletter_frequency', [
  'hebdo',
  'quotidien',
  'jamais',
]);

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  username: varchar('username', { length: 50 }).notNull().unique(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: varchar('password', { length: 255 }).notNull(),
  displayName: varchar('display_name', { length: 100 }),
  avatar: text('avatar'),
  bio: text('bio'),
  coverImage: text('cover_image'),
  website: text('website'),
  location: varchar('location', { length: 100 }),
  role: roleEnum('role').default('user').notNull(),
  reputation: integer('reputation').default(0).notNull(),
  // #15-16 Reputation System
  score: integer('score').default(0).notNull(),
  credibilityScore: integer('credibility_score').default(0).notNull(),
  badges: text('badges')
    .array()
    .default(sql`ARRAY[]::text[]`),
  // #22 Newsletter preferences
  newsletterZones: text('newsletter_zones')
    .array()
    .default(sql`ARRAY[]::text[]`),
  newsletterFrequency: newsletterFrequencyEnum('newsletter_frequency')
    .default('hebdo')
    .notNull(),
  // #27 Personalized feed preferences
  preferredZones: text('preferred_zones')
    .array()
    .default(sql`ARRAY[]::text[]`),
  preferredCategories: text('preferred_categories')
    .array()
    .default(sql`ARRAY[]::text[]`),
  isVerified: boolean('is_verified').default(false).notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  lastLoginAt: timestamp('last_login_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
