import { User } from './user';

export interface Article {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  createdAt: string;
  updatedAt: string;
  authorId?: number | null;
  author?: User;
  zone?: string;
  type?: string;
  status?: string;
  viewCount?: number;
  isFeatured?: boolean;
  publishedAt?: string;
  category?: string; // "france", "tech", "monde", "economie", "actualite"
  readTime?: string; // "5 min", "12 min"
  // Engagement fields
  reliabilityScore?: number;
  reliabilityVotes?: number;
  verdictQuestion?: string | null;
  verdictOui?: number;
  verdictNon?: number;
  confrontationType?: boolean;
  confrontationAuthor2Id?: number | null;
  confrontationContent2?: string | null;
  confrontationResult?: string | null;
  difficultyLevel?: string | null;
  difficultyVotes?: number;
  // Avis choices fields
  hasChoices?: boolean;
  choicesLabel?: string | null;
  choicesDeadline?: string | null;
  // Source info — articles externes
  isExternal?: boolean;
  sourceUrl?: string | null;
  sourceName?: string;
  sourceType?: string; // "user" | "newsapi" | "rss_lemonde" | "rss_techcrunch" | "rss_bbc" | "rss_france24"
  sourceFavicon?: string;
  // Sharing & Stats
  sharesCount?: number;
  totalVotes?: number;
  // Rating for AVIS (extracted from scraped content or user-provided)
  rating?: number | null;
}
