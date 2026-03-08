import { useEffect } from 'react';
import { useSocket } from './useSocket';

interface UseCommentSocketProps {
  targetId: number;
  targetType: string;
  onNewComment?: (comment: any) => void;
  onCommentLiked?: (commentId: number, count: number) => void;
}

interface UseAvisSocketProps {
  articleId: number;
  onVoteUpdate?: (results: any) => void;
}

export function useCommentSocket({
  targetId,
  targetType,
  onNewComment,
  onCommentLiked,
}: UseCommentSocketProps) {
  const socketState = useSocket();

  useEffect(() => {
    if (!socketState || !socketState.connected) return;

    const socket = socketState.socket;
    if (!socket) return;

    // Join room for this content
    socket.emit('joinContent', { contentId: targetId, contentType: targetType });

    // Listen for new comments
    if (onNewComment) {
      socket.on(`new_comment_${targetId}`, (comment: any) => {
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
  }, [socketState, targetId, targetType, onNewComment, onCommentLiked]);
}

export function useAvisSocket({
  articleId,
  onVoteUpdate,
}: UseAvisSocketProps) {
  const socketState = useSocket();

  useEffect(() => {
    if (!socketState || !socketState.connected) return;

    const socket = socketState.socket;
    if (!socket || !onVoteUpdate) return;

    // Join room for this article
    socket.emit('joinContent', { contentId: articleId, contentType: 'avis' });

    // Listen for vote updates
    socket.on(`avis_vote_${articleId}`, (results: any) => {
      onVoteUpdate(results);
    });

    return () => {
      // Leave room when unmounting
      socket.emit('leaveContent', { contentId: articleId });
    };
  }, [socketState, articleId, onVoteUpdate]);
}
