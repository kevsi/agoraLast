import { User } from './user';

export interface Debat {
  id: string;
  title: string;
  description: string;
  slug: string;
  author: User;
  createdAt: string;
  /** Champs réels renvoyés par GET /forum/debates (mesuré au curl 2026-12-12). */
  authorId?: number;
  status?: 'open' | 'closed' | 'archived';
  category?: 'arenes' | 'chaos-board' | 'discussions' | 'hall-of-fame';
  closedAt?: string | null;
  pourCount?: number;
  contreCount?: number;
  viewCount?: number;
  argumentsCount?: number;
  featured?: boolean;
  sharesCount?: number;
  pourPercent?: number;
  votesCount?: number;
}