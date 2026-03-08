'use client';
import { useState, useEffect } from 'react';
import { Comment } from '@/types/comment';

export default function useComments() {
  const [comments, setComments] = useState<Comment[]>([]);
  useEffect(() => {
    setComments([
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
    ]);
  }, []);
  return comments;
}
