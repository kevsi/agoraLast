import {
  pgTable,
  serial,
  varchar,
  text,
  timestamp,
  integer,
  boolean,
  pgEnum,
  uniqueIndex,
  json,
} from 'drizzle-orm/pg-core';
import { users } from './users.schema';

export const articleStatusEnum = pgEnum('article_status', [
  'draft',
  'published',
  'archived',
]);
export const articleTypeEnum = pgEnum('article_type', [
  'article',
  'avis',
  'tuto',
  'dossier',
]);
export const articleZoneEnum = pgEnum('article_zone', [
  'pulse',
  'savoir',
  'avis',
  'forum',
  'place',
]);
export const difficultyLevelEnum = pgEnum('difficulty_level', [
  'debutant',
  'intermediaire',
  'avance',
]);

export const articles = pgTable(
  'articles',
  {
    id: serial('id').primaryKey(),
    title: varchar('title', { length: 255 }).notNull(),
    slug: varchar('slug', { length: 255 }).notNull().unique(),
    content: text('content').notNull(),
    excerpt: text('excerpt'),
    coverImage: text('cover_image'),
    coverImagePublicId: text('cover_image_public_id'), // Cloudinary public ID for deletion
    type: articleTypeEnum('type').default('article').notNull(),
    zone: articleZoneEnum('zone').default('pulse').notNull(),
    status: articleStatusEnum('status').default('draft').notNull(),
    // Auteur — NULLABLE pour articles externes
    authorId: integer('author_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    viewCount: integer('view_count').default(0).notNull(),
    sharesCount: integer('shares_count').default(0).notNull(),
    isFeatured: boolean('is_featured').default(false).notNull(),
    // Source externe
    sourceUrl: text('source_url'), // URL source pour articles crawlés depuis NewsAPI
    sourceName: text('source_name'), // ex: "Le Monde", "TechCrunch"
    sourceType: text('source_type').default('user'), // 'user' | 'newsapi' | 'rss_lemonde' | 'rss_techcrunch' | 'rss_bbc' | 'rss_france24'
    sourceFavicon: text('source_favicon'), // favicon du média
    category: text('category'), // "france", "tech", "monde", "economie", "actualite"
    readTime: text('read_time'), // "5 min", "12 min"
    isExternal: boolean('is_external').default(false), // true si article crawlé
    // #12 Thermometer of Truth
    reliabilityScore: integer('reliability_score').default(0).notNull(),
    reliabilityVotes: integer('reliability_votes').default(0).notNull(),
    // #14 Verdict of the People
    verdictQuestion: text('verdict_question'),
    verdictOui: integer('verdict_oui').default(0).notNull(),
    verdictNon: integer('verdict_non').default(0).notNull(),
    // #17 Avis Choices (système de choix temporels)
    hasChoices: boolean('has_choices').default(false).notNull(),
    choicesLabel: text('choices_label'), // La question posée aux lecteurs
    choicesDeadline: timestamp('choices_deadline'), // Date limite pour voter
    // #18 Confrontation
    confrontationType: boolean('confrontation_type').default(false).notNull(),
    confrontationAuthor2Id: integer('confrontation_author2_id').references(
      () => users.id,
    ),
    confrontationContent2: text('confrontation_content2'),
    confrontationResult: varchar('confrontation_result', { length: 50 }),
    // #20 Difficulty Level
    difficultyLevel: difficultyLevelEnum('difficulty_level'),
    difficultyVotes: integer('difficulty_votes').default(0).notNull(),
    // AI Summary fields
    aiExcerpt: text('ai_excerpt'),
    aiKeyPoints: json('ai_key_points'),
    aiReadTime: integer('ai_read_time'),
    aiSuggestedTags: json('ai_suggested_tags'),
    // Rating for AVIS (extracted from scraped content)
    rating: integer('rating'),
    // Video flag
    hasVideo: boolean('has_video'),
    // Reliability fields
    reliabilityLevel: varchar('reliability_level'),
    reliabilitySignals: json('reliability_signals'),
    reliabilityWarning: text('reliability_warning'),
    // Tags
    tags: text('tags').array(),
    publishedAt: timestamp('published_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => ({
    sourceUrlIdx: uniqueIndex('articles_source_url_idx').on(table.sourceUrl),
  }),
);

export type Article = typeof articles.$inferSelect;
export type NewArticle = typeof articles.$inferInsert;
