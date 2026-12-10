'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Lightbulb, Loader2, Send } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { commentsAPI, usersAPI } from '@/lib/api';
import { buttonStyles } from '@/components/ui/button-styles';
import { cn } from '@/lib/utils';
import type { CommentView as Comment } from '@/types/comment-view';

interface CommentFormProps {
  targetId: string;
  targetType: string;
  parentId?: string;
  replyTo?: string;
  onSuccess: (comment: Comment) => void;
  onCancel?: () => void;
  collapsible?: boolean;
}

interface UserMention {
  id: string;
  username: string;
}

export function CommentForm({
  targetId,
  targetType,
  parentId,
  replyTo,
  onSuccess,
  collapsible = false,
}: CommentFormProps) {
  const { isAuthenticated, user } = useAuth();
  const [content, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(!collapsible);
  const [showMentions, setShowMentions] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  const [mentionSuggestions, setMentionSuggestions] = useState<UserMention[]>([]);
  const [mentionIndex, setMentionIndex] = useState(-1);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const mentionRef = useRef<HTMLDivElement>(null);

  const charCount = content.length;
  const isValid = charCount >= 2 && charCount <= 1000;
  const isReply = Boolean(parentId);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 300) + 'px';
    }
  }, [content]);

  // Détecte @ et fetch suggestions
  const handleAtMention = useCallback(async (text: string) => {
    const lastAtIndex = text.lastIndexOf('@');
    if (lastAtIndex === -1) {
      setShowMentions(false);
      return;
    }

    const afterAt = text.slice(lastAtIndex + 1);
    // Si on a un espace ou caractère non-alphanumériques après @, on ferme
    if (/[\s!@#$%^&*()+=[\]{};:'",.<>/?\\|`~]/.test(afterAt)) {
      setShowMentions(false);
      return;
    }

    setMentionQuery(afterAt);
    if (afterAt.length > 1) {
      try {
        const results = await usersAPI.search(afterAt, 5);
        const payload = results as unknown as { data?: UserMention[] } | UserMention[];
        setMentionSuggestions(Array.isArray(payload) ? payload : payload.data ?? []);
        setShowMentions(true);
        setMentionIndex(-1);
      } catch (err) {
        console.error('Mention search error:', err);
        setShowMentions(false);
      }
    }
  }, []);

  const handleMentionSelect = useCallback(
    (username: string) => {
      const lastAtIndex = content.lastIndexOf('@');
      const before = content.slice(0, lastAtIndex);
      const after = content.slice(lastAtIndex + mentionQuery.length + 1);
      const newContent = `${before}@${username} ${after}`;
      setText(newContent);
      setShowMentions(false);
      setMentionQuery('');
      textareaRef.current?.focus();
    },
    [content, mentionQuery],
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Ctrl+Enter submit
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (isValid) handleSubmit(e);
    }

    // Navigation mentions
    if (showMentions && mentionSuggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setMentionIndex(prev => (prev < mentionSuggestions.length - 1 ? prev + 1 : prev));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setMentionIndex(prev => (prev > 0 ? prev - 1 : -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (mentionIndex >= 0) {
          handleMentionSelect(mentionSuggestions[mentionIndex].username);
        }
      }
    }

    // Escape
    if (e.key === 'Escape') {
      setShowMentions(false);
      if (collapsible && !content.trim()) {
        setExpanded(false);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    setText(newContent);
    handleAtMention(newContent);
  };

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!isValid || !isAuthenticated) return;

    setLoading(true);
    try {
      const created = await commentsAPI.create({
        content,
        targetId: Number(targetId),
        targetType,
        parentId: isReply ? Number(parentId) : undefined,
      });
      setText('');
      setExpanded(!collapsible);
      // L'API renvoie des ids numériques : on projette vers la forme attendue par l'UI.
      onSuccess({
        id: String(created.id),
        content: created.content,
        authorId: String(created.authorId),
        likesCount: created.likesCount ?? 0,
        repliesCount: created.repliesCount ?? 0,
        createdAt: created.createdAt,
        author: created.author
          ? {
              username: created.author.username,
              avatar: created.author.avatarUrl,
              reputation: created.author.reputation,
            }
          : undefined,
      });
    } catch (err) {
      console.error('Comment error:', err);
      alert('Erreur publication');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <p className="rounded-md border border-line bg-surface-2 px-4 py-3 text-center text-sm text-ink-muted">
        <Link href="/auth/login" className="font-semibold text-accent hover:underline">
          Connecte-toi
        </Link>{' '}
        pour commenter
      </p>
    );
  }

  const avatarInitial = user?.username?.charAt(0).toUpperCase();

  return (
    <form onSubmit={handleSubmit} className="rounded-md border border-line bg-surface-2 p-4">
      {/* En-tête replié */}
      {collapsible && !expanded && (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="flex w-full items-center gap-3 text-left text-sm text-ink-muted transition-colors duration-150 hover:text-ink"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-3 text-xs font-semibold text-accent">
            {avatarInitial}
          </span>
          <span>Ajoute un commentaire…</span>
        </button>
      )}

      {expanded && (
        <div>
          {/* Avatar + zone de saisie */}
          <div className="mb-3 flex gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-3 text-xs font-semibold text-accent">
              {avatarInitial}
            </span>

            <div className="relative flex-1">
              <label htmlFor="comment-content" className="sr-only">
                Ton commentaire
              </label>
              <textarea
                id="comment-content"
                ref={textareaRef}
                value={content}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                placeholder={isReply ? `Réponds à @${replyTo}…` : 'Ajoute un commentaire… (@ pour mentionner)'}
                disabled={loading}
                className="min-h-20 w-full resize-none rounded-md border border-line bg-surface-1 p-3 text-sm text-ink outline-none transition-colors duration-150 placeholder:text-ink-subtle focus:border-accent disabled:opacity-60"
              />

              {/* Suggestions de mention */}
              {showMentions && mentionSuggestions.length > 0 && (
                <div
                  ref={mentionRef}
                  role="listbox"
                  aria-label="Membres à mentionner"
                  className="absolute bottom-full left-3 right-3 z-10 mb-1 max-h-50 overflow-y-auto rounded-md border border-line bg-surface-3"
                >
                  {mentionSuggestions.map((mention, i) => (
                    <button
                      key={mention.id}
                      type="button"
                      role="option"
                      aria-selected={i === mentionIndex}
                      onClick={() => handleMentionSelect(mention.username)}
                      className={cn(
                        'w-full px-3 py-2.5 text-left text-xs transition-colors duration-150',
                        i < mentionSuggestions.length - 1 && 'border-b border-line',
                        i === mentionIndex ? 'bg-surface-2 text-accent' : 'text-ink-muted hover:text-ink',
                      )}
                    >
                      @{mention.username}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Pied : compteur + actions */}
          <div className="flex items-center justify-between gap-3">
            <span
              className={cn(
                'text-xs tabular-nums',
                charCount > 900 ? 'text-zone-pulse' : 'text-ink-subtle',
              )}
            >
              {charCount}/1000
            </span>

            <div className="flex items-center gap-2">
              {collapsible && (
                <button
                  type="button"
                  onClick={() => {
                    setExpanded(false);
                    setText('');
                  }}
                  disabled={loading}
                  className={buttonStyles('ghost', 'sm')}
                >
                  Annuler
                </button>
              )}
              <button type="submit" disabled={!isValid || loading} className={buttonStyles('primary', 'sm')}>
                {loading ? (
                  <>
                    <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
                    Publication…
                  </>
                ) : (
                  <>
                    <Send aria-hidden="true" className="size-3.5" />
                    Publier
                  </>
                )}
              </button>
            </div>
          </div>

          <p className="mt-2 flex items-center gap-1.5 text-[0.6875rem] italic text-ink-subtle">
            <Lightbulb aria-hidden="true" className="size-3" />
            Ctrl+Entrée pour publier
          </p>
        </div>
      )}
    </form>
  );
}

export default CommentForm;
