CREATE TYPE "public"."newsletter_frequency" AS ENUM('hebdo', 'quotidien', 'jamais');--> statement-breakpoint
CREATE TYPE "public"."difficulty_level" AS ENUM('debutant', 'intermediaire', 'avance');--> statement-breakpoint
CREATE TYPE "public"."reliability_vote_type" AS ENUM('fiable', 'douteux', 'faux');--> statement-breakpoint
CREATE TYPE "public"."emotional_reaction_type" AS ENUM('mindblown', 'hot', 'skeptical', 'confused');--> statement-breakpoint
CREATE TABLE "reliability_votes" (
	"id" serial PRIMARY KEY NOT NULL,
	"article_id" integer NOT NULL,
	"user_id" integer NOT NULL,
	"vote" "reliability_vote_type" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "reliability_votes_article_user_unique" UNIQUE("article_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "verdict_votes" (
	"id" serial PRIMARY KEY NOT NULL,
	"article_id" integer NOT NULL,
	"user_id" integer NOT NULL,
	"choice" varchar(50) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "verdict_votes_article_user_unique" UNIQUE("article_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "difficulty_votes" (
	"id" serial PRIMARY KEY NOT NULL,
	"article_id" integer NOT NULL,
	"user_id" integer NOT NULL,
	"level" "difficulty_level" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "difficulty_votes_article_user_unique" UNIQUE("article_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "emotional_reactions" (
	"id" serial PRIMARY KEY NOT NULL,
	"article_id" integer NOT NULL,
	"user_id" integer NOT NULL,
	"reaction_type" "emotional_reaction_type" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "emotional_reactions_article_user_unique" UNIQUE("article_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "dossiers" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar(255) NOT NULL,
	"slug" varchar(255) NOT NULL,
	"description" text NOT NULL,
	"cover_emoji" varchar(10),
	"tags" text[] DEFAULT ARRAY[]::text[],
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "dossiers_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "dossier_articles" (
	"id" serial PRIMARY KEY NOT NULL,
	"dossier_id" integer NOT NULL,
	"article_id" integer NOT NULL,
	"order" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "dossier_articles_dossier_article_unique" UNIQUE("dossier_id","article_id")
);
--> statement-breakpoint
CREATE TABLE "annonce_reviews" (
	"id" serial PRIMARY KEY NOT NULL,
	"annonce_id" integer NOT NULL,
	"reviewer_id" integer NOT NULL,
	"rating" integer NOT NULL,
	"comment" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "annonce_reviews_annonce_reviewer_unique" UNIQUE("annonce_id","reviewer_id")
);
--> statement-breakpoint
CREATE TABLE "hall_of_fame_archives" (
	"id" serial PRIMARY KEY NOT NULL,
	"category" varchar(50) NOT NULL,
	"title" varchar(255) NOT NULL,
	"target_id" integer NOT NULL,
	"target_type" varchar(50) NOT NULL,
	"score" integer NOT NULL,
	"period" varchar(50) NOT NULL,
	"rank" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "newsletter_subscribers" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" varchar(255) NOT NULL,
	"zones" text[] DEFAULT ARRAY[]::text[],
	"frequency" "newsletter_frequency" DEFAULT 'hebdo' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "newsletter_subscribers_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "score" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "credibility_score" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "badges" text[] DEFAULT ARRAY[]::text[];--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "newsletter_zones" text[] DEFAULT ARRAY[]::text[];--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "newsletter_frequency" "newsletter_frequency" DEFAULT 'hebdo' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "preferred_zones" text[] DEFAULT ARRAY[]::text[];--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "preferred_categories" text[] DEFAULT ARRAY[]::text[];--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "cover_image_public_id" text;--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "reliability_score" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "reliability_votes" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "verdict_question" text;--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "verdict_oui" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "verdict_non" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "confrontation_type" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "confrontation_author2_id" integer;--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "confrontation_content2" text;--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "confrontation_result" varchar(50);--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "difficulty_level" "difficulty_level";--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "difficulty_votes" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "annonces" ADD COLUMN "reputation_score" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "annonces" ADD COLUMN "total_reviews" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "reliability_votes" ADD CONSTRAINT "reliability_votes_article_id_articles_id_fk" FOREIGN KEY ("article_id") REFERENCES "public"."articles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reliability_votes" ADD CONSTRAINT "reliability_votes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "verdict_votes" ADD CONSTRAINT "verdict_votes_article_id_articles_id_fk" FOREIGN KEY ("article_id") REFERENCES "public"."articles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "verdict_votes" ADD CONSTRAINT "verdict_votes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "difficulty_votes" ADD CONSTRAINT "difficulty_votes_article_id_articles_id_fk" FOREIGN KEY ("article_id") REFERENCES "public"."articles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "difficulty_votes" ADD CONSTRAINT "difficulty_votes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "emotional_reactions" ADD CONSTRAINT "emotional_reactions_article_id_articles_id_fk" FOREIGN KEY ("article_id") REFERENCES "public"."articles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "emotional_reactions" ADD CONSTRAINT "emotional_reactions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dossier_articles" ADD CONSTRAINT "dossier_articles_dossier_id_dossiers_id_fk" FOREIGN KEY ("dossier_id") REFERENCES "public"."dossiers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dossier_articles" ADD CONSTRAINT "dossier_articles_article_id_articles_id_fk" FOREIGN KEY ("article_id") REFERENCES "public"."articles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "annonce_reviews" ADD CONSTRAINT "annonce_reviews_annonce_id_annonces_id_fk" FOREIGN KEY ("annonce_id") REFERENCES "public"."annonces"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "annonce_reviews" ADD CONSTRAINT "annonce_reviews_reviewer_id_users_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "articles" ADD CONSTRAINT "articles_confrontation_author2_id_users_id_fk" FOREIGN KEY ("confrontation_author2_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;