import type { User } from './user';
import type { Article } from './article';
import type { Comment } from './comment';
import type { AvisChoice, AvisChoicesResult } from './avis';
import type { Debat } from './debat';
import type { Annonce } from './annonce';
import type { Vote } from './vote';
import type { Zone } from './zone';

// User types
export type { User };

// Article types
export type { Article } from './article';

// Comment types
export type { Comment } from './comment';

// Avis types
export type { AvisChoice, AvisChoicesResult } from './avis';

// Debat types
export type { Debat } from './debat';

// Annonce types
export type { Annonce } from './annonce';

// Vote types
export type { Vote } from './vote';

// Zone types
export type { Zone } from './zone';

// ─────────────────────────────────────────────────────────
// Additional types for API responses and backend schemas
// ─────────────────────────────────────────────────────────

// Pagination
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

// Auth
export interface AuthUser {
  id: number;
  username: string;
  email: string;
  role: 'user' | 'moderator' | 'admin';
  avatarUrl?: string;
  reputation: number;
  badges: UserBadge[];
  newsletter: boolean;
  emailVerified: boolean;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

// Notifications
export type NotificationType = 
  | 'comment' 
  | 'reply' 
  | 'vote' 
  | 'reliability' 
  | 'choice' 
  | 'mention' 
  | 'follow' 
  | 'system';

export interface Notification {
  id: number;
  userId: number;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

// Badges
export type BadgeRequirement = 
  | 'first_article' 
  | 'first_comment' 
  | 'verified' 
  | 'reputation_100' 
  | 'reputation_500' 
  | 'reputation_1000' 
  | 'contributor' 
  | 'veteran';

export interface Badge {
  id: number;
  name: string;
  description: string;
  icon: string;
  requirement: BadgeRequirement;
  createdAt: string;
}

export interface UserBadge {
  id: number;
  userId: number;
  badgeId: number;
  badge?: Badge;
  earnedAt: string;
  progress: number;
}

// Reactions
export type ReactionType = 'like' | 'love' | 'haha' | 'wow' | 'sad' | 'angry';

export interface Reaction {
  id: number;
  userId: number;
  targetId: number;
  targetType: string;
  reactionType: ReactionType;
  createdAt: string;
}

// Dossiers
export interface Dossier {
  id: number;
  title: string;
  slug: string;
  description: string;
  coverEmoji?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

// Forum/Debates
export interface DebateArgument {
  id: number;
  debateId: number;
  authorId: number;
  author?: AuthUser;
  content: string;
  position: 'pour' | 'contre';
  likesCount: number;
  userLiked?: boolean;
  createdAt: string;
}

// Avis choices (from backend)
export interface AvisChoiceBackend {
  id: number;
  articleId: number;
  label: string;
  emoji: string;
  color: string;
  votesCount: number;
  order: number;
  createdAt: string;
}

export interface AvisVote {
  id: number;
  userId: number;
  articleId: number;
  choiceId: number;
  createdAt: string;
}

// Reliability
export interface ReliabilityVote {
  vote: 'fiable' | 'douteux' | 'faux';
}

export interface ReliabilityScore {
  score: number;
  votes: number;
  userVote: ReliabilityVote['vote'] | null;
}

// Search results
export interface SearchResults {
  articles: Article[];
  debates: Debat[];
  annonces: Annonce[];
  users: AuthUser[];
}

// Trending
export interface TrendingArticle {
  id: number;
  title: string;
  slug: string;
  coverImage?: string;
  zone?: string;
  viewCount: number;
  reliabilityScore?: number;
}

export interface TrendingDebate {
  id: number;
  title: string;
  slug: string;
  votesCount: number;
  pourPercent?: number;
}

// Signalements/Reports
export type ReportReason = 
  | 'spam' 
  | 'harassment' 
  | 'misinformation' 
  | 'inappropriate' 
  | 'other';

export interface Report {
  id: number;
  reporterId: number;
  targetId: number;
  targetType: string;
  reason: ReportReason;
  description?: string;
  status: 'pending' | 'reviewed' | 'resolved' | 'rejected';
  createdAt: string;
}

// Admin types
export interface AdminStats {
  totalUsers: number;
  totalArticles: number;
  totalAnnonces: number;
  totalComments: number;
  totalDebates: number;
  activeUsers: number;
  pendingReports: number;
}

/** Ligne de `admin_logs` (schéma agora-api/src/db/schema/admin-logs.schema.ts). */
export interface AdminLog {
  id: number;
  adminId: number;
  action: string;
  targetType: string;
  targetId: number;
  details: string | null;
  createdAt: string;
}

/** Réponse de `GET /admin/logs` : l'API renvoie `{ data, total, page, totalPages }`. */
export interface AdminLogPage {
  data: AdminLog[];
  total: number;
  page: number;
  totalPages: number;
}

export interface UserWithStats extends AuthUser {
  articlesCount: number;
  commentsCount: number;
  debatesCount: number;
  lastActive?: string;
}

export interface ArticleWithStats extends Omit<Article, 'author'> {
  author?: User;
  commentsCount: number;
  sharesCount: number;
}