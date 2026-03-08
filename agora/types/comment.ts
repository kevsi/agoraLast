import { User } from './user';

export interface Comment {
  id: number;
  content: string;
  author: User;
  authorId: number;
  targetId: number;
  targetType: 'article' | 'annonce' | 'debat' | 'avis';
  parentId?: number;
  depth: 0 | 1;
  likesCount: number;
  repliesCount: number;
  userLiked?: boolean;
  edited: boolean;
  editedAt?: string;
  createdAt: string;
  deletedAt?: string;
  replies?: Comment[];
}

