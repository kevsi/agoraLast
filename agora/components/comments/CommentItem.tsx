'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { EyeOff, Flag, Heart, Loader2, Pin } from 'lucide-react';
import { commentsAPI } from '@/lib/api';
import { buttonStyles } from '@/components/ui/button-styles';
import { cn } from '@/lib/utils';
import type { CommentView as Comment } from '@/types/comment-view';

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

export function CommentItem({ comment, isPinned = false }: CommentItemProps) {
  const [userLiked, setUserLiked] = useState(comment.userLiked || false);
  const [likesCount, setLikesCount] = useState(comment.likesCount);
  const [isLiking, setIsLiking] = useState(false);
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDetails, setReportDetails] = useState('');
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const [hiddenComments, setHiddenComments] = useState<Set<string>>(
    new Set(
      typeof window !== 'undefined'
        ? JSON.parse(localStorage.getItem('hiddenComments') || '[]')
        : [],
    ),
  );

  const isDeleted = !!comment.deletedAt;
  const isHidden = hiddenComments.has(comment.id);
  const avatarInitial = comment.author?.username?.charAt(0).toUpperCase() || '?';

  const handleLike = useCallback(async () => {
    if (isLiking) return;
    setIsLiking(true);

    try {
      const commentIdNum = parseInt(comment.id, 10);
      if (userLiked) {
        await commentsAPI.unlike(commentIdNum);
        setUserLiked(false);
        setLikesCount(Math.max(0, likesCount - 1));
      } else {
        await commentsAPI.like(commentIdNum);
        setUserLiked(true);
        setLikesCount(likesCount + 1);
      }
    } catch (err) {
      console.error('Like error:', err);
    } finally {
      setIsLiking(false);
    }
  }, [userLiked, likesCount, comment.id, isLiking]);

  const handleHide = useCallback(() => {
    setHiddenComments(prev => {
      const newSet = new Set(prev);
      newSet.add(comment.id);
      localStorage.setItem('hiddenComments', JSON.stringify(Array.from(newSet)));
      return newSet;
    });
  }, [comment.id]);

  const handleUnhide = useCallback(() => {
    setHiddenComments(prev => {
      const newSet = new Set(prev);
      newSet.delete(comment.id);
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

  if (isHidden && !isDeleted) {
    return (
      <div className="border-b border-line py-3">
        <button
          type="button"
          onClick={handleUnhide}
          className="w-full text-center text-xs text-ink-subtle transition-colors duration-150 hover:text-ink-muted"
        >
          Commentaire masqué · cliquer pour afficher
        </button>
      </div>
    );
  }

  // Rendu si supprimé
  if (isDeleted) {
    return (
      <div className="border-b border-line py-3">
        <p className="text-xs italic text-ink-subtle">
          Commentaire supprimé · {formatDate(comment.deletedAt || comment.createdAt)}
        </p>
      </div>
    );
  }

  return (
    <div id={`comment-${comment.id}`} className="relative flex gap-3 border-b border-line py-4">
      {/* Avatar */}
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-3 text-xs font-semibold text-ink">
        {avatarInitial}
      </span>

      {/* Contenu */}
      <div className="min-w-0 flex-1">
        {/* En-tête */}
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <Link
            href={`/profil/${comment.author?.username}`}
            className="text-sm font-semibold text-ink transition-colors duration-150 hover:text-accent"
          >
            {comment.author?.username}
          </Link>

          {comment.author?.reputation && comment.author.reputation > 0 ? (
            <span className="rounded-xs bg-accent/10 px-2 py-0.5 text-[0.6875rem] font-semibold tabular-nums text-accent">
              +{comment.author.reputation}
            </span>
          ) : null}

          <span className="text-xs text-ink-subtle">{formatDate(comment.createdAt)}</span>

          {comment.updatedAt ? (
            <span className="text-[0.6875rem] italic text-ink-subtle">modifié</span>
          ) : null}

          {isPinned ? (
            <span className="inline-flex items-center gap-1 rounded-xs bg-accent/10 px-2 py-0.5 text-[0.6875rem] font-semibold text-accent">
              <Pin aria-hidden="true" className="size-3" />
              Épinglé
            </span>
          ) : null}
        </div>

        {/* Contenu */}
        <p className="my-2 break-words text-sm leading-relaxed text-ink-muted">{comment.content}</p>

        {/* Actions */}
        <div className="mt-3 flex items-center gap-4">
          <button
            type="button"
            onClick={handleLike}
            disabled={isLiking}
            aria-pressed={userLiked}
            aria-label={userLiked ? 'Retirer le like' : 'Aimer ce commentaire'}
            className={cn(
              'inline-flex items-center gap-1.5 text-xs font-medium transition-colors duration-150',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
              'disabled:pointer-events-none disabled:opacity-50',
              userLiked ? 'text-zone-pulse' : 'text-ink-subtle hover:text-ink-muted',
            )}
          >
            <Heart
              aria-hidden="true"
              className={cn('size-4', userLiked && 'fill-zone-pulse')}
            />
            <span className="tabular-nums">{likesCount}</span>
          </button>

          <button
            type="button"
            onClick={handleHide}
            title="Masquer ce commentaire"
            className="text-ink-subtle transition-colors duration-150 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <EyeOff aria-hidden="true" className="size-4" />
            <span className="sr-only">Masquer ce commentaire</span>
          </button>

          <button
            type="button"
            onClick={() => setShowReportForm(!showReportForm)}
            title="Signaler ce commentaire"
            aria-expanded={showReportForm}
            className="text-ink-subtle transition-colors duration-150 hover:text-zone-pulse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Flag aria-hidden="true" className="size-4" />
            <span className="sr-only">Signaler ce commentaire</span>
          </button>
        </div>

        {/* Formulaire de signalement */}
        {showReportForm && (
          <div className="mt-3 rounded-md border border-line bg-surface-2 p-3">
            <div className="mb-2">
              <label htmlFor={`report-reason-${comment.id}`} className="mb-1 block text-xs text-ink-muted">
                Motif
              </label>
              <select
                id={`report-reason-${comment.id}`}
                value={reportReason}
                onChange={e => setReportReason(e.target.value)}
                className="w-full rounded-sm border border-line bg-surface-1 px-2 py-1.5 text-xs text-ink outline-none focus:border-accent"
              >
                <option value="">— Sélectionner —</option>
                <option value="spam">Spam</option>
                <option value="hate">Discours haineux</option>
                <option value="harassment">Harcèlement</option>
                <option value="misinformation">Désinformation</option>
                <option value="other">Autre</option>
              </select>
            </div>

            <div className="mb-2">
              <label htmlFor={`report-details-${comment.id}`} className="mb-1 block text-xs text-ink-muted">
                Détails (optionnel)
              </label>
              <textarea
                id={`report-details-${comment.id}`}
                value={reportDetails}
                onChange={e => setReportDetails(e.target.value)}
                placeholder="Explique pourquoi…"
                className="min-h-15 w-full rounded-sm border border-line bg-surface-1 px-2 py-1.5 text-xs text-ink outline-none placeholder:text-ink-subtle focus:border-accent"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleReport}
                disabled={isSubmittingReport}
                className={cn(
                  'inline-flex h-8 items-center gap-1.5 rounded-sm border border-zone-pulse/40 px-3 text-xs font-medium text-zone-pulse',
                  'transition-colors duration-150 hover:bg-zone-pulse/10',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                  'disabled:pointer-events-none disabled:opacity-50',
                )}
              >
                {isSubmittingReport ? (
                  <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
                ) : (
                  <Flag aria-hidden="true" className="size-3.5" />
                )}
                Signaler
              </button>
              <button type="button" onClick={() => setShowReportForm(false)} className={buttonStyles('ghost', 'sm')}>
                Annuler
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default CommentItem;
