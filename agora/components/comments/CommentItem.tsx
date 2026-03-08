'use client';

import { useState, useCallback, useState as useStateRef } from 'react';
import { commentsAPI } from '@/lib/api';
import Link from 'next/link';
import CommentForm from './CommentForm';

interface Comment {
  id: string;
  content: string;
  authorId: string;
  author?: {
    username: string;
    avatar?: string;
    reputation?: number;
  };
  likesCount: number;
  repliesCount: number;
  createdAt: string;
  updatedAt?: string;
  deletedAt?: string | null;
  userLiked?: boolean;
  pinnedAt?: string | null;
}

interface CommentItemProps {
  comment: Comment;
  targetId: string;
  targetType: string;
  currentUserId?: string;
  isContentAuthor?: boolean;
  isPinned?: boolean;
  onUpdated?: (comment: Comment) => void;
  onDeleted?: (id: string) => void;
  onPin?: (comment: Comment) => void;
  onUnpin?: (id: string) => void;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "À l'instant";
  if (diffMins < 60) return `Il y a ${diffMins}min`;
  if (diffHours < 24) return `Il y a ${diffHours}h`;
  if (diffDays < 7) return `Il y a ${diffDays}j`;
  return date.toLocaleDateString('fr-FR');
}

export function CommentItem({
  comment,
  targetId,
  targetType,
  currentUserId,
  isContentAuthor = false,
  isPinned = false,
  onUpdated,
  onDeleted,
  onPin,
  onUnpin,
}: CommentItemProps) {
  const [userLiked, setUserLiked] = useState(comment.userLiked || false);
  const [likesCount, setLikesCount] = useState(comment.likesCount);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDetails, setReportDetails] = useState('');
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const [hiddenComments, setHiddenComments] = useState<Set<string>>(
    new Set(
      typeof window !== 'undefined'
        ? JSON.parse(localStorage.getItem('hiddenComments') || '[]')
        : []
    )
  );

  const isDeleted = !!comment.deletedAt;
  const isOwn = currentUserId === comment.authorId;
  const canDelete = isOwn || isContentAuthor;
  const canPin = isContentAuthor;
  const canEdit = isOwn && !isDeleted && new Date().getTime() - new Date(comment.createdAt).getTime() < 86400000;
  const isHidden = hiddenComments.has(comment.id);
  const avatarInitial = comment.author?.username?.charAt(0).toUpperCase() || '?';

  const handleLike = useCallback(async () => {
    if (isLiking) return;
    setIsLiking(true);

    try {
      if (userLiked) {
        await commentsAPI.unlike(comment.id);
        setUserLiked(false);
        setLikesCount(Math.max(0, likesCount - 1));
      } else {
        await commentsAPI.like(comment.id);
        setUserLiked(true);
        setLikesCount(likesCount + 1);
      }
    } catch (err) {
      console.error('Like error:', err);
    } finally {
      setIsLiking(false);
    }
  }, [userLiked, likesCount, comment.id, isLiking]);

  const handleDelete = useCallback(async () => {
    if (!confirm('Supprimer ce commentaire ?')) return;

    try {
      await commentsAPI.delete(comment.id);
      onDeleted?.(comment.id);
    } catch (err) {
      console.error('Delete error:', err);
      alert('Erreur suppression');
    }
  }, [comment.id, onDeleted]);

  const handlePin = useCallback(async () => {
    try {
      await commentsAPI.pin(comment.id, {
        targetId: Number(targetId),
        targetType,
      });
      onPin?.(comment);
    } catch (err) {
      console.error('Pin error:', err);
      alert('Erreur épinglage');
    }
  }, [comment, targetId, targetType, onPin]);

  const handleUnpin = useCallback(async () => {
    try {
      await commentsAPI.unpin(comment.id);
      onUnpin?.(comment.id);
    } catch (err) {
      console.error('Unpin error:', err);
      alert('Erreur dépinglage');
    }
  }, [comment.id, onUnpin]);

  const handleHide = useCallback(() => {
    setHiddenComments(prev => {
      const newSet = new Set(prev);
      newSet.add(comment.id);
      localStorage.setItem('hiddenComments', JSON.stringify(Array.from(newSet)));
      return newSet;
    });
  }, [comment.id]);

  const handleReport = useCallback(async () => {
    if (!reportReason || !reportDetails.trim()) {
      alert('Remplis tous les champs');
      return;
    }

    setIsSubmittingReport(true);
    try {
      await commentsAPI.report(comment.id, {
        reason: reportReason,
        details: reportDetails,
      });
      alert('Merci de ton signalement');
      setShowReportForm(false);
      setReportReason('');
      setReportDetails('');
    } catch (err) {
      console.error('Report error:', err);
      alert('Erreur signalement');
    } finally {
      setIsSubmittingReport(false);
    }
  }, [reportReason, reportDetails, comment.id]);

  const handleCopyLink = useCallback(() => {
    const url = `${window.location.href}#comment-${comment.id}`;
    navigator.clipboard.writeText(url);
    alert('Lien copié !');
  }, [comment.id]);

  const handleShare = useCallback(() => {
    if (navigator.share) {
      navigator.share({
        title: 'AGORA - Commentaire',
        text: comment.content.slice(0, 100),
        url: `${window.location.href}#comment-${comment.id}`,
      });
    }
  }, [comment.content, comment.id]);

  if (isHidden && !isDeleted) {
    return (
      <div style={{ padding: '12px 0', borderBottom: '1px solid #111' }}>
        <div
          style={{
            color: '#6b7280',
            fontSize: 13,
            textAlign: 'center',
            cursor: 'pointer',
          }}
          onClick={() => {
            setHiddenComments(prev => {
              const newSet = new Set(prev);
              newSet.delete(comment.id);
              localStorage.setItem('hiddenComments', JSON.stringify(Array.from(newSet)));
              return newSet;
            });
          }}
        >
          [Commentaire masqué] • Cliquer pour afficher
        </div>
      </div>
    );
  }

  // Rendu si supprimé
  if (isDeleted) {
    return (
      <div style={{ padding: '12px 0', borderBottom: '1px solid #111' }}>
        <div
          style={{
            color: '#6b7280',
            fontSize: 13,
            fontStyle: 'italic',
          }}
        >
          Commentaire supprimé • {formatDate(comment.deletedAt || comment.createdAt)}
        </div>
      </div>
    );
  }

  return (
    <div
      id={`comment-${comment.id}`}
      style={{
        display: 'flex',
        gap: 12,
        padding: '16px 0',
        borderBottom: '1px solid #111',
        position: 'relative',
      }}
    >
      {/* Avatar */}
      <div
        style={{
          width: 38,
          height: 38,
          borderRadius: '50%',
          background: '#1a1a1a',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontWeight: 700,
          fontSize: 14,
          flexShrink: 0,
        }}
      >
        {avatarInitial}
      </div>

      {/* Contenu */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* En-tête */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 4,
            flexWrap: 'wrap',
          }}
        >
          <Link
            href={`/profil/${comment.author?.username}`}
            style={{
              fontWeight: 700,
              color: 'white',
              fontSize: 13,
              textDecoration: 'none',
            }}
          >
            {comment.author?.username}
          </Link>

          {comment.author?.reputation && comment.author.reputation > 0 && (
            <span
              style={{
                background: '#facc1520',
                color: '#facc15',
                padding: '2px 8px',
                borderRadius: 4,
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              +{comment.author.reputation}
            </span>
          )}

          <span style={{ color: '#6b7280', fontSize: 12 }}>
            {formatDate(comment.createdAt)}
          </span>

          {comment.updatedAt && (
            <span style={{ color: '#4b5563', fontSize: 11, fontStyle: 'italic' }}>
              modifié
            </span>
          )}

          {isPinned && (
            <span
              style={{
                background: '#facc1510',
                color: '#facc15',
                padding: '2px 8px',
                borderRadius: 4,
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              📌
            </span>
          )}
        </div>

        {/* Contenu */}
        <p
          style={{
            color: '#d1d5db',
            fontSize: 14,
            lineHeight: 1.6,
            margin: '8px 0',
            wordBreak: 'break-word',
          }}
        >
          {comment.content}
        </p>

        {/* Actions */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            marginTop: 12,
            fontSize: 13,
          }}
        >
          {/* Like */}
          <button
            onClick={handleLike}
            disabled={isLiking}
            style={{
              background: 'none',
              border: 'none',
              color: userLiked ? '#ef4444' : '#6b7280',
              cursor: isLiking ? 'wait' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontWeight: 600,
              fontSize: 13,
              transition: 'all 200ms ease',
              animation: userLiked ? 'bounceHeart 600ms ease' : 'none',
            }}
          >
            <span style={{ fontSize: 16 }}>{userLiked ? '❤️' : '🤍'}</span>
            {likesCount}
          </button>

          {/* Hide */}
          <button
            onClick={handleHide}
            title="Masquer ce commentaire"
            style={{
              background: 'none',
              border: 'none',
              color: '#6b7280',
              cursor: 'pointer',
              fontSize: 16,
              transition: 'color 200ms ease',
            }}
            onMouseEnter={e => {
              (e.target as HTMLButtonElement).style.color = '#facc15';
            }}
            onMouseLeave={e => {
              (e.target as HTMLButtonElement).style.color = '#6b7280';
            }}
          >
            🙈
          </button>

          {/* Report */}
          <button
            onClick={() => setShowReportForm(!showReportForm)}
            title="Signaler ce commentaire"
            style={{
              background: 'none',
              border: 'none',
              color: '#6b7280',
              cursor: 'pointer',
              fontSize: 16,
              transition: 'color 200ms ease',
            }}
            onMouseEnter={e => {
              (e.target as HTMLButtonElement).style.color = '#ef4444';
            }}
            onMouseLeave={e => {
              (e.target as HTMLButtonElement).style.color = '#6b7280';
            }}
          >
            🚩
          </button>
        </div>

        {/* Formulaire signalement */}
        {showReportForm && (
          <div
            style={{
              marginTop: 12,
              padding: 12,
              background: '#0f0f0f',
              border: '1px solid #1a1a1a',
              borderRadius: 8,
            }}
          >
            <div style={{ marginBottom: 8 }}>
              <label
                style={{
                  display: 'block',
                  fontSize: 12,
                  color: '#9ca3af',
                  marginBottom: 4,
                }}
              >
                Motif
              </label>
              <select
                value={reportReason}
                onChange={e => setReportReason(e.target.value)}
                style={{
                  width: '100%',
                  padding: '6px 8px',
                  background: '#1a1a1a',
                  border: '1px solid #2d2d2d',
                  color: 'white',
                  borderRadius: 4,
                  fontSize: 12,
                }}
              >
                <option value="">-- Sélectionner --</option>
                <option value="spam">Spam</option>
                <option value="hate">Discours haineux</option>
                <option value="harassment">Harcèlement</option>
                <option value="misinformation">Désinformation</option>
                <option value="other">Autre</option>
              </select>
            </div>

            <div style={{ marginBottom: 8 }}>
              <label
                style={{
                  display: 'block',
                  fontSize: 12,
                  color: '#9ca3af',
                  marginBottom: 4,
                }}
              >
                Détails (optionnel)
              </label>
              <textarea
                value={reportDetails}
                onChange={e => setReportDetails(e.target.value)}
                placeholder="Explique pourquoi..."
                style={{
                  width: '100%',
                  padding: '8px',
                  background: '#1a1a1a',
                  border: '1px solid #2d2d2d',
                  color: 'white',
                  borderRadius: 4,
                  fontSize: 12,
                  minHeight: 60,
                  fontFamily: 'inherit',
                }}
              />
            </div>

            <div
              style={{
                display: 'flex',
                gap: 8,
              }}
            >
              <button
                onClick={handleReport}
                disabled={isSubmittingReport}
                style={{
                  padding: '6px 12px',
                  background: '#ef4444',
                  border: 'none',
                  color: 'white',
                  borderRadius: 4,
                  cursor: isSubmittingReport ? 'wait' : 'pointer',
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                {isSubmittingReport ? '⏳' : '🚩'} Signaler
              </button>
              <button
                onClick={() => setShowReportForm(false)}
                style={{
                  padding: '6px 12px',
                  background: 'transparent',
                  border: '1px solid #2d2d2d',
                  color: '#9ca3af',
                  borderRadius: 4,
                  cursor: 'pointer',
                  fontSize: 12,
                }}
              >
                Annuler
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes bounceHeart {
          0%, 100% { transform: scale(1); }
          25% { transform: scale(1.3); }
          50% { transform: scale(1); }
          75% { transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
}

export default CommentItem;
