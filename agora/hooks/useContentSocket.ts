import { useEffect } from 'react';
import type { AvisChoicesResult, Comment } from '@/types';
import { useSocket } from './useSocket';

interface UseCommentSocketProps {
  targetId: number;
  targetType: string;
  onNewComment?: (comment: Comment) => void;
  onCommentLiked?: (commentId: number, count: number) => void;
}

interface UseAvisSocketProps {
  articleId: number;
  onVoteUpdate?: (results: AvisChoicesResult) => void;
}

export function useCommentSocket({
  targetId,
  targetType,
  onNewComment,
  onCommentLiked,
}: UseCommentSocketProps) {
  const { socket, connected } = useSocket();

  useEffect(() => {
    if (!socket || !connected) return;

    // Join room for this content
    socket.emit('joinContent', { contentId: targetId, contentType: targetType });

    // Listen for new comments
    if (onNewComment) {
      socket.on(`new_comment_${targetId}`, (comment: Comment) => {
        onNewComment(comment);
      });
    }

    // Listen for liked comments
    if (onCommentLiked) {
      socket.on('comment_liked', ({ commentId, count }: { commentId: number; count: number }) => {
        onCommentLiked(commentId, count);
      });
    }

    return () => {
      // Leave room when unmounting
      socket.emit('leaveContent', { contentId: targetId });
    };
  }, [socket, connected, targetId, targetType, onNewComment, onCommentLiked]);
}

export function useAvisSocket({
  articleId,
  onVoteUpdate,
}: UseAvisSocketProps) {
  const { socket, connected } = useSocket();

  useEffect(() => {
    if (!socket || !connected) return;

    if (!onVoteUpdate) return;

    // Join room for this article
    socket.emit('joinContent', { contentId: articleId, contentType: 'avis' });

    // Listen for vote updates
    socket.on(`avis_vote_${articleId}`, (results: AvisChoicesResult) => {
      onVoteUpdate(results);
    });

    return () => {
      // Leave room when unmounting
      socket.emit('leaveContent', { contentId: articleId });
    };
  }, [socket, connected, articleId, onVoteUpdate]);
}
