-- Add columns to articles table for Priority 2-4 features
ALTER TABLE articles ADD COLUMN IF NOT EXISTS reliability_score integer DEFAULT 0 NOT NULL;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS reliability_votes integer DEFAULT 0 NOT NULL;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS verdict_question text;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS verdict_oui integer DEFAULT 0 NOT NULL;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS verdict_non integer DEFAULT 0 NOT NULL;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS confrontation_type boolean DEFAULT false NOT NULL;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS confrontation_author2_id integer REFERENCES users(id);
ALTER TABLE articles ADD COLUMN IF NOT EXISTS confrontation_content2 text;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS confrontation_result varchar(50);
ALTER TABLE articles ADD COLUMN IF NOT EXISTS difficulty_level difficulty_level;
ALTER TABLE articles ADD COLUMN IF NOT EXISTS difficulty_votes integer DEFAULT 0 NOT NULL;

-- Add columns to users table for reputation and preferences
ALTER TABLE users ADD COLUMN IF NOT EXISTS score integer DEFAULT 0 NOT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS credibility_score integer DEFAULT 0 NOT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS badges text[] DEFAULT ARRAY[]::text[];
ALTER TABLE users ADD COLUMN IF NOT EXISTS newsletter_zones text[] DEFAULT ARRAY[]::text[];
ALTER TABLE users ADD COLUMN IF NOT EXISTS newsletter_frequency newsletter_frequency DEFAULT 'hebdo' NOT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS preferred_zones text[] DEFAULT ARRAY[]::text[];
ALTER TABLE users ADD COLUMN IF NOT EXISTS preferred_categories text[] DEFAULT ARRAY[]::text[];

-- Add columns to annonces table for reviews
ALTER TABLE annonces ADD COLUMN IF NOT EXISTS reputation_score integer DEFAULT 0 NOT NULL;
ALTER TABLE annonces ADD COLUMN IF NOT EXISTS total_reviews integer DEFAULT 0 NOT NULL;

-- Create enum types
CREATE TYPE IF NOT EXISTS reliability_vote_type AS ENUM ('fiable', 'douteux', 'faux');
CREATE TYPE IF NOT EXISTS emotional_reaction_type AS ENUM ('mindblown', 'hot', 'skeptical', 'confused');
CREATE TYPE IF NOT EXISTS difficulty_level AS ENUM ('debutant', 'intermediaire', 'avance');
CREATE TYPE IF NOT EXISTS newsletter_frequency AS ENUM ('hebdo', 'quotidien', 'jamais');

--> statement-breakpoint

-- Create table for reliability votes (#12)
CREATE TABLE IF NOT EXISTS reliability_votes (
	id serial PRIMARY KEY NOT NULL,
	article_id integer NOT NULL REFERENCES articles(id),
	user_id integer NOT NULL REFERENCES users(id),
	vote reliability_vote_type NOT NULL,
	created_at timestamp DEFAULT now() NOT NULL,
	UNIQUE(article_id, user_id)
);

--> statement-breakpoint

-- Create table for verdict votes (#14)
CREATE TABLE IF NOT EXISTS verdict_votes (
	id serial PRIMARY KEY NOT NULL,
	article_id integer NOT NULL REFERENCES articles(id),
	user_id integer NOT NULL REFERENCES users(id),
	choice varchar(50) NOT NULL,
	created_at timestamp DEFAULT now() NOT NULL,
	UNIQUE(article_id, user_id)
);

--> statement-breakpoint

-- Create table for difficulty votes (#20)
CREATE TABLE IF NOT EXISTS difficulty_votes (
	id serial PRIMARY KEY NOT NULL,
	article_id integer NOT NULL REFERENCES articles(id),
	user_id integer NOT NULL REFERENCES users(id),
	level difficulty_level NOT NULL,
	created_at timestamp DEFAULT now() NOT NULL,
	updated_at timestamp DEFAULT now() NOT NULL,
	UNIQUE(article_id, user_id)
);

--> statement-breakpoint

-- Create table for emotional reactions (#25)
CREATE TABLE IF NOT EXISTS emotional_reactions (
	id serial PRIMARY KEY NOT NULL,
	article_id integer NOT NULL REFERENCES articles(id),
	user_id integer NOT NULL REFERENCES users(id),
	reaction_type emotional_reaction_type NOT NULL,
	created_at timestamp DEFAULT now() NOT NULL,
	updated_at timestamp DEFAULT now() NOT NULL,
	UNIQUE(article_id, user_id)
);

--> statement-breakpoint

-- Create table for dossiers (#21)
CREATE TABLE IF NOT EXISTS dossiers (
	id serial PRIMARY KEY NOT NULL,
	title varchar(255) NOT NULL,
	slug varchar(255) NOT NULL UNIQUE,
	description text NOT NULL,
	cover_emoji varchar(10),
	tags text[] DEFAULT ARRAY[]::text[],
	created_at timestamp DEFAULT now() NOT NULL,
	updated_at timestamp DEFAULT now() NOT NULL
);

--> statement-breakpoint

-- Create table for dossier articles (#21)
CREATE TABLE IF NOT EXISTS dossier_articles (
	id serial PRIMARY KEY NOT NULL,
	dossier_id integer NOT NULL REFERENCES dossiers(id),
	article_id integer NOT NULL REFERENCES articles(id),
	"order" integer NOT NULL,
	created_at timestamp DEFAULT now() NOT NULL,
	UNIQUE(dossier_id, article_id)
);

--> statement-breakpoint

-- Create table for annonce reviews (#26)
CREATE TABLE IF NOT EXISTS annonce_reviews (
	id serial PRIMARY KEY NOT NULL,
	annonce_id integer NOT NULL REFERENCES annonces(id),
	reviewer_id integer NOT NULL REFERENCES users(id),
	rating integer NOT NULL,
	comment text,
	created_at timestamp DEFAULT now() NOT NULL,
	updated_at timestamp DEFAULT now() NOT NULL,
	UNIQUE(annonce_id, reviewer_id)
);

--> statement-breakpoint

-- Create table for Hall of Fame archives (#23)
CREATE TABLE IF NOT EXISTS hall_of_fame_archives (
	id serial PRIMARY KEY NOT NULL,
	category varchar(50) NOT NULL,
	title varchar(255) NOT NULL,
	target_id integer NOT NULL,
	target_type varchar(50) NOT NULL,
	score integer NOT NULL,
	period varchar(50) NOT NULL,
	rank integer NOT NULL,
	created_at timestamp DEFAULT now() NOT NULL
);

--> statement-breakpoint

-- Create table for newsletter subscribers (#22)
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
	id serial PRIMARY KEY NOT NULL,
	email varchar(255) NOT NULL UNIQUE,
	zones text[] DEFAULT ARRAY[]::text[],
	frequency newsletter_frequency DEFAULT 'hebdo' NOT NULL,
	is_active boolean DEFAULT true NOT NULL,
	created_at timestamp DEFAULT now() NOT NULL,
	updated_at timestamp DEFAULT now() NOT NULL
);

--> statement-breakpoint

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_reliability_votes_article_id ON reliability_votes(article_id);
CREATE INDEX IF NOT EXISTS idx_verdict_votes_article_id ON verdict_votes(article_id);
CREATE INDEX IF NOT EXISTS idx_difficulty_votes_article_id ON difficulty_votes(article_id);
CREATE INDEX IF NOT EXISTS idx_emotional_reactions_article_id ON emotional_reactions(article_id);
CREATE INDEX IF NOT EXISTS idx_dossier_articles_dossier_id ON dossier_articles(dossier_id);
CREATE INDEX IF NOT EXISTS idx_annonce_reviews_annonce_id ON annonce_reviews(annonce_id);
