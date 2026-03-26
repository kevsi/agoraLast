-- Migration: Add rating column to articles table
-- Run this before running the migration script

ALTER TABLE articles ADD COLUMN rating INTEGER;

-- Create index for faster queries on rating
CREATE INDEX IF NOT EXISTS articles_rating_idx ON articles(rating) WHERE rating IS NOT NULL;
