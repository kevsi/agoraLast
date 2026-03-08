import { Pool } from 'pg';

const pool = new Pool({
  user: 'postgres',
  password: 'ALEX123',
  host: 'localhost',
  port: 5432,
  database: 'agora',
});

const sql = `
-- Create comment_likes table
CREATE TABLE IF NOT EXISTS comment_likes (
  id SERIAL PRIMARY KEY,
  comment_id INTEGER NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES "users"(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL,
  UNIQUE(comment_id, user_id)
);

-- Create avis_choices table
CREATE TABLE IF NOT EXISTS avis_choices (
  id SERIAL PRIMARY KEY,
  article_id INTEGER NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  emoji TEXT NOT NULL,
  color TEXT NOT NULL,
  votes_count INTEGER DEFAULT 0 NOT NULL,
  "order" INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS avis_choices_article_id_idx ON avis_choices(article_id);

-- Create avis_votes table
CREATE TABLE IF NOT EXISTS avis_votes (
  id SERIAL PRIMARY KEY,
  article_id INTEGER NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  choice_id INTEGER NOT NULL REFERENCES avis_choices(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES "users"(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL,
  UNIQUE(article_id, user_id)
);

CREATE INDEX IF NOT EXISTS avis_votes_article_id_idx ON avis_votes(article_id);
CREATE INDEX IF NOT EXISTS avis_votes_user_id_idx ON avis_votes(user_id);

-- Add avis fields to articles table if they don't exist
ALTER TABLE articles 
ADD COLUMN IF NOT EXISTS has_choices BOOLEAN DEFAULT false NOT NULL,
ADD COLUMN IF NOT EXISTS choices_label TEXT,
ADD COLUMN IF NOT EXISTS choices_deadline TIMESTAMP;

-- Add new fields to comments table if they don't exist
ALTER TABLE comments
ADD COLUMN IF NOT EXISTS target_id INTEGER,
ADD COLUMN IF NOT EXISTS target_type TEXT,
ADD COLUMN IF NOT EXISTS depth INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS likes_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS replies_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS edited BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS edited_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW() NOT NULL;

-- Create indices on comments
CREATE INDEX IF NOT EXISTS comments_target_id_type_idx ON comments(target_id, target_type);
CREATE INDEX IF NOT EXISTS comments_parent_id_idx ON comments(parent_id);
CREATE INDEX IF NOT EXISTS comments_author_id_idx ON comments(author_id);
CREATE INDEX IF NOT EXISTS comment_likes_comment_id_idx ON comment_likes(comment_id);
CREATE INDEX IF NOT EXISTS comment_likes_user_id_idx ON comment_likes(user_id);
`;

async function runMigration() {
  const client = await pool.connect();
  try {
    console.log('[Migration] Starting database schema updates...');
    
    // Execute the SQL
    await client.query(sql);
    
    console.log('[Migration] ✅ All schema updates completed successfully!');
  } catch (error) {
    console.error('[Migration] ❌ Error executing migration:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

runMigration().catch(console.error);
