CREATE TYPE "public"."debate_category" AS ENUM('arenes', 'chaos-board', 'discussions', 'hall-of-fame');--> statement-breakpoint
ALTER TABLE "debates" ADD COLUMN "category" "debate_category" DEFAULT 'discussions' NOT NULL;--> statement-breakpoint
-- Peuplement des 16 débats existants (mesuré 2026-12-12) :
-- #1-6 = grands débats avec votes réels (pour/contre = 3/3) -> arenes ;
-- #7-16 = propositions ouvertes sans vote -> chaos-board.
UPDATE "debates" SET "category" = 'arenes' WHERE id BETWEEN 1 AND 6;--> statement-breakpoint
UPDATE "debates" SET "category" = 'chaos-board' WHERE id BETWEEN 7 AND 16;
