import { User } from './user';

export interface Debat {
  id: string;
  title: string;
  description: string;
  slug: string;
  author: User;
  createdAt: string;
  argumentsCount?: number;
  category?: string;
  featured?: boolean;
  sharesCount?: number;
  pourPercent?: number;
  votesCount?: number;
}