'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { commentsAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import CommentForm from './CommentForm';
import CommentItem from './CommentItem';

interface Comment {
  id: string;
  content: string;
  authorId: string;
  targetId: string;
  targetType: string;
  parentId?: string | null;
  depth: 0 | 1;
  likesCount: number;
  repliesCount: number;
  deletedAt?: string | null;
  createdAt: string;
  userLiked?: boolean;
  author?: { username: string; avatar?: string };
  pinnedAt?: string | null;
}

interface CommentSectionProps {
  targetId: string | number;
  targetType: string;
}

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
        const response = await commentsAPI.getAll(
          Number(targetId),
          targetType,
          p,
          10,
          s
        );
        // L'API renvoie des ids numériques ; le composant travaille en string.
        const data = response as unknown as { data: Comment[]; total: number };
        if (append) {
          setComments(prev => [...prev, ...(data.data || [])]);
        } else {
          const mainComments = (data.data || []).filter(
            (c: Comment) => !c.pinnedAt
          );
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
    [targetId, targetType, sort]
  );

  useEffect(() => {
    fetchComments(1);
  }, [sort, fetchComments]);

  const handleNewComment = useCallback((comment: Comment) => {
    setComments(prev => [comment, ...prev]);
    setTotal(prev => prev + 1);
  }, []);

  const handleCommentUpdated = useCallback((updated: Comment) => {
    setComments(prev =>
      prev.map(c => (c.id === updated.id ? updated : c))
    );
  }, []);

  const handleCommentDeleted = useCallback((id: string) => {
    setComments(prev =>
      prev.map(c =>
        c.id === id
          ? { ...c, deletedAt: new Date().toISOString() }
          : c
      )
    );
    setTotal(prev => Math.max(0, prev - 1));
  }, []);

  const handlePin = useCallback((comment: Comment) => {
    setPinnedComment(comment);
    setComments(prev => prev.filter(c => c.id !== comment.id));
  }, []);

  const handleUnpin = useCallback((id: string) => {
    setPinnedComment(null);
  }, []);

  // Highlight d'ancre si présente
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash.startsWith('#comment-')) return;

    const commentId = hash.replace('#comment-', '');
    const timer = setTimeout(() => {
      const el = document.getElementById(`comment-${commentId}`);
      if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.style.outline = '2px solid #facc15';
      el.style.background = '#facc1508';
      el.style.borderRadius = '12px';
      el.style.transition = 'outline 1s ease, background 1s ease';
      setTimeout(() => {
        el.style.outline = '2px solid transparent';
        el.style.background = 'transparent';
      }, 2000);
    }, 800);

    return () => clearTimeout(timer);
  }, [comments]);

  const totalPages = Math.ceil(total / 10);
  const hasMore = page < totalPages;

  return (
    <section style={{ marginTop: 48 }}>
      {/* En-tête */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24,
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 20 }}>💬</span>
          <h3
            style={{
              fontFamily: "'Syne', sans-serif",
              fontWeight: 800,
              fontSize: 20,
              color: 'white',
              margin: 0,
            }}
          >
            {total} commentaire{total > 1 ? 's' : ''}
          </h3>
        </div>

        {/* Tabs de tri */}
        <div
          style={{
            display: 'flex',
            gap: 0,
            background: '#0f0f0f',
            border: '1px solid #1a1a1a',
            borderRadius: 10,
            overflow: 'hidden',
          }}
        >
          {(['recent', 'popular'] as const).map(s => (
            <button
              key={s}
              onClick={() => setSort(s)}
              style={{
                padding: '8px 16px',
                background: sort === s ? '#1a1a1a' : 'transparent',
                border: 'none',
                color: sort === s ? 'white' : '#6b7280',
                cursor: 'pointer',
                fontWeight: sort === s ? 700 : 500,
                fontSize: 13,
                transition: 'all 150ms ease',
              }}
            >
              {s === 'recent' ? '🕐 Récents' : '🔥 Populaires'}
            </button>
          ))}
        </div>
      </div>

      {/* Séparateur gradient */}
      <div
        style={{
          height: 1,
          background: 'linear-gradient(90deg, #facc15 0%, transparent 60%)',
          marginBottom: 24,
        }}
      />

      {/* Formulaire si connecté */}
      {isAuthenticated ? (
        <CommentForm
          targetId={String(targetId)}
          targetType={targetType}
          onSuccess={handleNewComment}
          collapsible
        />
      ) : (
        <div
          style={{
            padding: 16,
            background: '#0f0f0f',
            border: '1px solid #1a1a1a',
            borderRadius: 12,
            textAlign: 'center',
            color: '#6b7280',
            fontSize: 14,
            marginBottom: 24,
          }}
        >
          <a href="/login" style={{ color: '#facc15', fontWeight: 700, textDecoration: 'none' }}>
            Connecte-toi
          </a>
          {' '}pour commenter
        </div>
      )}

      {/* Liste */}
      {loading && page === 1 ? (
        // Skeleton x3
        <div>
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                gap: 12,
                padding: '16px 0',
                borderBottom: '1px solid #111',
              }}
            >
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  background: '#1a1a1a',
                  flexShrink: 0,
                  animation: 'shimmer 1.5s infinite',
                }}
              />
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    height: 12,
                    width: '30%',
                    background: '#1a1a1a',
                    borderRadius: 4,
                    marginBottom: 8,
                  }}
                />
                <div
                  style={{
                    height: 10,
                    width: '80%',
                    background: '#141414',
                    borderRadius: 4,
                    marginBottom: 6,
                  }}
                />
                <div
                  style={{
                    height: 10,
                    width: '60%',
                    background: '#141414',
                    borderRadius: 4,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : comments.length === 0 && !pinnedComment ? (
        <div
          style={{
            textAlign: 'center',
            padding: '40px 20px',
            background: '#0a0a0a',
            borderRadius: 16,
            border: '1px solid #1a1a1a',
          }}
        >
          <div style={{ fontSize: 40, marginBottom: 12 }}>💬</div>
          <div style={{ color: 'white', fontWeight: 700, marginBottom: 8 }}>
            Sois le premier à commenter
          </div>
          <div style={{ color: '#4b5563', fontSize: 13 }}>
            Partage ton avis sur ce contenu
          </div>
        </div>
      ) : (
        <div>
          {/* Commentaire épinglé */}
          {pinnedComment && (
            <div style={{ marginBottom: 16 }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  background: '#facc1510',
                  border: '1px solid #facc1520',
                  borderRadius: 99,
                  padding: '4px 12px',
                  fontSize: 11,
                  color: '#facc15',
                  fontWeight: 700,
                  marginBottom: 8,
                }}
              >
                📌 Épinglé
              </div>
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

          {/* Commentaires normaux */}
          {comments.map((comment, index) => (
            <div
              key={comment.id}
              id={`comment-${comment.id}`}
              style={{
                animation: `fadeUp 300ms ease ${index * 40}ms both`,
                borderBottom: '1px solid #111',
              }}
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

          {/* Voir plus */}
          {hasMore && (
            <div style={{ textAlign: 'center', marginTop: 24 }}>
              <button
                onClick={() => fetchComments(page + 1, sort, true)}
                disabled={loadingMore}
                ref={observerTarget}
                style={{
                  padding: '10px 28px',
                  background: 'transparent',
                  border: '1px solid #1f1f1f',
                  color: '#6b7280',
                  borderRadius: 10,
                  cursor: loadingMore ? 'wait' : 'pointer',
                  fontWeight: 600,
                  fontSize: 13,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  transition: 'all 150ms ease',
                  opacity: loadingMore ? 0.6 : 1,
                }}
              >
                {loadingMore
                  ? <>⏳ Chargement...</>
                  : `📲 Voir ${Math.min(10, total - comments.length)} de plus`}
              </button>
            </div>
          )}
        </div>
      )}

      <style>{`
        @keyframes shimmer {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </section>
  );
}

export default CommentSection;
