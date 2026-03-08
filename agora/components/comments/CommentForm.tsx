'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { commentsAPI, usersAPI } from '@/lib/api';
import Link from 'next/link';

interface CommentFormProps {
  targetId: string;
  targetType: string;
  parentId?: string;
  replyTo?: string;
  onSuccess: (comment: any) => void;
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
  onCancel,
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
  const handleAtMention = useCallback(
    async (text: string) => {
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
          setMentionSuggestions((results as any)?.data || results || []);
          setShowMentions(true);
          setMentionIndex(-1);
        } catch (err) {
          console.error('Mention search error:', err);
          setShowMentions(false);
        }
      }
    },
    []
  );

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
    [content, mentionQuery]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Ctrl+Enter submit
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (isValid) handleSubmit(e as any);
    }

    // Navigation mentions
    if (showMentions && mentionSuggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setMentionIndex(prev =>
          prev < mentionSuggestions.length - 1 ? prev + 1 : prev
        );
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || !isAuthenticated) return;

    setLoading(true);
    try {
      const comment = await commentsAPI.create({
        content,
        targetId: Number(targetId),
        targetType,
        parentId: isReply ? Number(parentId) : undefined,
      });
      setText('');
      setExpanded(!collapsible);
      onSuccess(comment);
    } catch (err) {
      console.error('Comment error:', err);
      alert('Erreur publication');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div
        style={{
          padding: 16,
          background: '#0f0f0f',
          border: '1px solid #1a1a1a',
          borderRadius: 12,
          textAlign: 'center',
          color: '#9ca3af',
          fontSize: 13,
        }}
      >
        <Link href="/auth/login" style={{ color: '#facc15', fontWeight: 700, textDecoration: 'none' }}>
          Connecte-toi
        </Link>
        {' '}pour commenter
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        padding: 16,
        background: '#0f0f0f',
        border: '1px solid #1a1a1a',
        borderRadius: 12,
        marginBottom: 24,
      }}
    >
      {/* En-tête collapsible */}
      {collapsible && !expanded && (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            width: '100%',
            background: 'none',
            border: 'none',
            color: '#6b7280',
            cursor: 'pointer',
            fontSize: 13,
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: '#1a1a1a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              color: '#facc15',
            }}
          >
            {user?.username?.charAt(0).toUpperCase()}
          </div>
          <span>Ajoute un commentaire...</span>
        </button>
      )}

      {expanded && (
        <div>
          {/* Avatar + textarea */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                background: '#1a1a1a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                color: '#facc15',
                flexShrink: 0,
              }}
            >
              {user?.username?.charAt(0).toUpperCase()}
            </div>

            <div style={{ flex: 1, position: 'relative' }}>
              <textarea
                ref={textareaRef}
                value={content}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                placeholder={isReply ? `Réponds à @${replyTo}...` : 'Ajoute un commentaire... (@ pour mentionner)'}
                disabled={loading}
                style={{
                  width: '100%',
                  minHeight: 80,
                  padding: '12px',
                  background: '#141414',
                  border: '1px solid #1a1a1a',
                  color: 'white',
                  borderRadius: 8,
                  fontFamily: 'inherit',
                  fontSize: 13,
                  resize: 'none',
                  outline: 'none',
                  transition: 'all 200ms ease',
                }}
                onFocus={e => {
                  e.currentTarget.style.borderColor = '#facc1540';
                }}
                onBlur={e => {
                  e.currentTarget.style.borderColor = '#1a1a1a';
                }}
              />

              {/* Dropdown mentions */}
              {showMentions && mentionSuggestions.length > 0 && (
                <div
                  ref={mentionRef}
                  style={{
                    position: 'absolute',
                    bottom: '100%',
                    left: 12,
                    right: 12,
                    background: '#1a1a1a',
                    border: '1px solid #2d2d2d',
                    borderRadius: 8,
                    maxHeight: 200,
                    overflowY: 'auto',
                    zIndex: 10,
                    marginBottom: 4,
                  }}
                >
                  {mentionSuggestions.map((user, i) => (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() => handleMentionSelect(user.username)}
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        background: i === mentionIndex ? '#2d2d2d' : 'transparent',
                        border: 'none',
                        color: i === mentionIndex ? '#facc15' : '#d1d5db',
                        textAlign: 'left',
                        cursor: 'pointer',
                        fontSize: 12,
                        borderBottom: i < mentionSuggestions.length - 1 ? '1px solid #111' : 'none',
                        transition: 'all 150ms ease',
                      }}
                    >
                      @{user.username}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Pied de page */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div
              style={{
                fontSize: 12,
                color: charCount > 900 ? '#ef4444' : '#6b7280',
              }}
            >
              {charCount}/1000 {charCount > 900 && '❌'}
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              {collapsible && (
                <button
                  type="button"
                  onClick={() => {
                    setExpanded(false);
                    setText('');
                  }}
                  disabled={loading}
                  style={{
                    padding: '8px 16px',
                    background: 'transparent',
                    border: '1px solid #1f1f1f',
                    color: '#6b7280',
                    borderRadius: 8,
                    cursor: loading ? 'wait' : 'pointer',
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  Annuler
                </button>
              )}
              <button
                type="submit"
                disabled={!isValid || loading}
                style={{
                  padding: '8px 16px',
                  background: isValid && !loading ? '#facc15' : '#6b5d00',
                  color: '#030305',
                  border: 'none',
                  borderRadius: 8,
                  cursor: isValid && !loading ? 'pointer' : 'not-allowed',
                  fontSize: 12,
                  fontWeight: 700,
                  transition: 'all 150ms ease',
                  opacity: isValid && !loading ? 1 : 0.5,
                }}
              >
                {loading ? '⏳ Publication...' : '✓ Publier'}
              </button>
            </div>
          </div>

          {/* Hint Ctrl+Enter */}
          <div
            style={{
              fontSize: 11,
              color: '#4b5563',
              marginTop: 8,
              fontStyle: 'italic',
            }}
          >
            💡 Ctrl+Entrée pour publier
          </div>
        </div>
      )}

      <style>{`
        textarea:focus {
          border-color: #facc1540;
        }
      `}</style>
    </form>
  );
}

export default CommentForm;
