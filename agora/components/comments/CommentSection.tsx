'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { ChevronDown, Clock, Flame, Loader2, MessageSquare, Pin } from 'lucide-react';
import { commentsAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { buttonStyles } from '@/components/ui/button-styles';
import { cn } from '@/lib/utils';
import type { CommentView as Comment } from '@/types/comment-view';
import CommentForm from './CommentForm';
import CommentItem from './CommentItem';

interface CommentSectionProps {
  targetId: string | number;
  targetType: string;
}

const SORTS = [
  { key: 'recent', label: 'Récents', Icon: Clock },
  { key: 'popular', label: 'Populaires', Icon: Flame },
] as const;

export function CommentSection({ targetId, targetType }: CommentSectionProps) {
  const { user, isAuthenticated } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [pinnedComment, setPinnedComment] = useState<Comment | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [sort, setSort] = useState<'recent' | 'popular'>('recent');
  const observerTarget = useRef<HTMLButtonElement>(null);

  const fetchComments = useCallback(
    async (p = 1, s = sort, append = false) => {
      if (p === 1) setLoading(true);
      else setLoadingMore(true);
      try {
        const response = await commentsAPI.getAll(Number(targetId), targetType, p, 10, s);
        // L'API renvoie des ids numériques ; le composant travaille en string.
        const data = response as unknown as { data: Comment[]; total: number };
        if (append) {
          setComments(prev => [...prev, ...(data.data || [])]);
        } else {
          const mainComments = (data.data || []).filter((c: Comment) => !c.pinnedAt);
          const pinned = (data.data || []).find((c: Comment) => c.pinnedAt);

          setComments(mainComments);
          if (pinned) setPinnedComment(pinned);
        }
        setTotal(data.total || 0);
        setPage(p);
      } catch (err) {
        console.error('Error fetching comments:', err);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [targetId, targetType, sort],
  );

  useEffect(() => {
    // `fetchComments` écrit `loading` : la microtâche évite un rendu synchrone dans le
    // corps de l'effet (règle react-hooks/set-state-in-effect).
    void Promise.resolve().then(() => fetchComments(1));
  }, [sort, fetchComments]);

  const handleNewComment = useCallback((comment: Comment) => {
    setComments(prev => [comment, ...prev]);
    setTotal(prev => prev + 1);
  }, []);

  const handleCommentUpdated = useCallback((updated: Comment) => {
    setComments(prev => prev.map(c => (c.id === updated.id ? updated : c)));
  }, []);

  const handleCommentDeleted = useCallback((id: string) => {
    setComments(prev =>
      prev.map(c => (c.id === id ? { ...c, deletedAt: new Date().toISOString() } : c)),
    );
    setTotal(prev => Math.max(0, prev - 1));
  }, []);

  const handlePin = useCallback((comment: Comment) => {
    setPinnedComment(comment);
    setComments(prev => prev.filter(c => c.id !== comment.id));
  }, []);

  const handleUnpin = useCallback(() => {
    setPinnedComment(null);
  }, []);

  // Surlignage temporaire du commentaire ciblé par l'ancre (couleurs = tokens, jamais de hex)
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash.startsWith('#comment-')) return;

    const commentId = hash.replace('#comment-', '');
    const timer = setTimeout(() => {
      const el = document.getElementById(`comment-${commentId}`);
      if (!el) return;
      el.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'center',
      });
      el.style.outline = '2px solid var(--accent)';
      el.style.outlineOffset = '4px';
      el.style.borderRadius = 'var(--radius-md)';
      el.style.transition = 'outline 1s ease';
      setTimeout(() => {
        el.style.outline = '2px solid transparent';
      }, 2000);
    }, 800);

    return () => clearTimeout(timer);
  }, [comments]);

  const totalPages = Math.ceil(total / 10);
  const hasMore = page < totalPages;

  return (
    <section>
      {/* En-tête : compte + tri */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <MessageSquare aria-hidden="true" className="size-5 text-accent" />
          <h3 className="text-h4 font-semibold text-ink">
            {total} commentaire{total > 1 ? 's' : ''}
          </h3>
        </div>

        <div className="flex overflow-hidden rounded-sm border border-line" role="group" aria-label="Trier les commentaires">
          {SORTS.map(({ key, label, Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setSort(key)}
              aria-pressed={sort === key}
              className={cn(
                'inline-flex h-9 items-center gap-1.5 px-4 text-xs transition-colors duration-150 ease-out',
                'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent',
                sort === key ? 'bg-surface-3 font-semibold text-ink' : 'text-ink-muted hover:text-ink',
              )}
            >
              <Icon aria-hidden="true" className="size-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6 h-px bg-line" />

      {isAuthenticated ? (
        <CommentForm
          targetId={String(targetId)}
          targetType={targetType}
          onSuccess={handleNewComment}
          collapsible
        />
      ) : (
        <p className="mb-6 rounded-md border border-line bg-surface-2 px-4 py-3 text-center text-sm text-ink-muted">
          <a href="/auth/login" className="font-semibold text-accent hover:underline">
            Connecte-toi
          </a>{' '}
          pour commenter
        </p>
      )}

      {loading && page === 1 ? (
        <div>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex animate-pulse gap-3 border-b border-line py-4">
              <div className="size-9 shrink-0 rounded-full bg-surface-3" />
              <div className="flex-1">
                <div className="mb-2 h-3 w-[30%] rounded-xs bg-surface-3" />
                <div className="mb-1.5 h-2.5 w-[80%] rounded-xs bg-surface-2" />
                <div className="h-2.5 w-[60%] rounded-xs bg-surface-2" />
              </div>
            </div>
          ))}
        </div>
      ) : comments.length === 0 && !pinnedComment ? (
        <div className="rounded-md border border-dashed border-line px-5 py-10 text-center">
          <MessageSquare aria-hidden="true" className="mx-auto size-7 text-ink-subtle" />
          <p className="mt-4 font-semibold text-ink">Sois le premier à commenter</p>
          <p className="mt-1 text-sm text-ink-muted">Partage ton avis sur ce contenu</p>
        </div>
      ) : (
        <div>
          {pinnedComment && (
            <div className="mb-4">
              <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-[0.6875rem] font-semibold text-accent">
                <Pin aria-hidden="true" className="size-3" />
                Épinglé
              </span>
              <CommentItem
                comment={pinnedComment}
                targetId={String(targetId)}
                targetType={targetType}
                isPinned
                currentUserId={user?.id != null ? String(user.id) : undefined}
                isContentAuthor={false}
                onUpdated={handleCommentUpdated}
                onDeleted={handleCommentDeleted}
                onUnpin={handleUnpin}
              />
            </div>
          )}

          {comments.map((comment, index) => (
            <div
              key={comment.id}
              id={`comment-${comment.id}`}
              className="animate-fadeInUp border-b border-line"
              style={{ animationDelay: `${index * 40}ms` }}
            >
              <CommentItem
                comment={comment}
                targetId={String(targetId)}
                targetType={targetType}
                currentUserId={user?.id != null ? String(user.id) : undefined}
                isContentAuthor={false}
                onUpdated={handleCommentUpdated}
                onDeleted={handleCommentDeleted}
                onPin={handlePin}
              />
            </div>
          ))}

          {hasMore && (
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => fetchComments(page + 1, sort, true)}
                disabled={loadingMore}
                ref={observerTarget}
                className={cn(buttonStyles('secondary', 'md'), 'inline-flex')}
              >
                {loadingMore ? (
                  <>
                    <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                    Chargement…
                  </>
                ) : (
                  <>
                    <ChevronDown aria-hidden="true" className="size-4" />
                    Voir {Math.min(10, total - comments.length)} de plus
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default CommentSection;
