'use client';
import { useState } from 'react';
import { Comment } from '@/types/comment';

const INITIAL_COMMENTS: Comment[] = [
  {
    id: 1,
    content: 'Très intéressant',
    author: { id: '2', username: 'alice', name: 'Alice', email: 'alice@example.com' },
    authorId: 2,
    targetId: 1,
    targetType: 'article',
    parentId: undefined,
    depth: 0,
    likesCount: 0,
    repliesCount: 0,
    userLiked: false,
    edited: false,
    editedAt: undefined,
    createdAt: '2026-03-01',
    deletedAt: undefined,
  },
];

export default function useComments() {
  const [comments] = useState<Comment[]>(() => INITIAL_COMMENTS);
  return comments;
}
