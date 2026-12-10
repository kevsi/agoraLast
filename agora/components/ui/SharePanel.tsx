'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AtSign,
  Briefcase,
  Check,
  FileText,
  Link2,
  MessageCircle,
  Send,
  Share2,
  Users,
  X,
} from 'lucide-react';
import { articlesAPI, annoncesAPI, forumAPI } from '@/lib/api';
import { cn } from '@/lib/utils';

type ShareType = 'article' | 'tuto' | 'avis' | 'annonce' | 'debat' | 'dossier';

interface SharePanelProps {
  type: ShareType;
  id: string;
  title: string;
  slug?: string;
  /** Conservé dans l'API du composant (appelé par `ShareButton`) : non affiché dans le panneau. */
  excerpt?: string;
  coverImage?: string;
  meta?: {
    difficulty?: string;
    readTime?: string;
    category?: string;
    price?: string;
    location?: string;
    pourPercent?: number;
    votesCount?: number;
  };
  sharesCount?: number;
  onClose: () => void;
  commentId?: string;
}

/**
 * Panneau de partage. Les cibles sociales sont des tuiles neutres (tokens) plutôt que
 * des boutons aux couleurs de marque : l'accent unique reste la règle, et lucide ne
 * fournit plus d'icônes de marque.
 */
export default function SharePanel({
  type,
  id,
  title,
  slug,
  coverImage,
  meta,
  sharesCount = 0,
  onClose,
  commentId,
}: SharePanelProps) {
  const [shares, setShares] = useState(sharesCount);
  const [copied, setCopied] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  // Fermeture au clavier : un panneau modal doit répondre à Échap.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    closeRef.current?.focus();
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  // Generate URL based on type
  const generateUrl = () => {
    let baseUrl = siteUrl;
    switch (type) {
      case 'article':
      case 'tuto':
      case 'avis':
      case 'dossier':
        baseUrl += `/${type === 'avis' ? 'avis' : type === 'tuto' ? 'savoir' : type === 'dossier' ? 'dossiers' : 'pulse'}/${slug}`;
        break;
      case 'annonce':
        baseUrl += `/place/${id}`;
        break;
      case 'debat':
        baseUrl += `/forum/${id}`;
        break;
    }
    if (commentId) {
      baseUrl += `#comment-${commentId}`;
    }
    return baseUrl;
  };

  // Generate message based on type
  // Les emoji restent dans le texte partagé (contenu envoyé à WhatsApp/X), pas dans l'interface.
  const generateMessage = () => {
    switch (type) {
      case 'article':
        return `"${title}" — à lire sur AGORA`;
      case 'tuto':
        return `📚 Tuto : ${title}${meta?.difficulty ? ` (${meta.difficulty}` : ''}${meta?.readTime ? ` · ${meta.readTime})` : ')'}`;
      case 'avis': {
        const votesInfo = meta?.votesCount ? ` — ${meta.votesCount} votes` : '';
        return `💬 Avis : ${title}${votesInfo}`;
      }
      case 'annonce': {
        let annonceMsg = `📢 ${title}`;
        if (meta?.price) annonceMsg += ` · ${meta.price}€`;
        if (meta?.location) annonceMsg += ` à ${meta.location}`;
        return annonceMsg;
      }
      case 'debat': {
        const pourPct = meta?.pourPercent ?? 50;
        const contrePct = 100 - pourPct;
        return `🔥 ${pourPct}% Pour vs ${contrePct}% Contre — ${meta?.votesCount ?? 0} votes`;
      }
      case 'dossier':
        return `📁 Dossier : ${title}`;
      default:
        return title;
    }
  };

  const url = generateUrl();
  const message = generateMessage();

  // Handle share increment
  const incrementShare = async () => {
    try {
      let result;
      if (type === 'article' || type === 'tuto' || type === 'avis') {
        result = await articlesAPI.share(parseInt(id));
      } else if (type === 'annonce') {
        result = await annoncesAPI.share(parseInt(id));
      } else if (type === 'debat') {
        result = await forumAPI.share(parseInt(id));
      }
      if (result?.sharesCount) {
        setShares(result.sharesCount);
      }
    } catch (error) {
      console.error('Failed to increment shares:', error);
    }
  };

  // Share handlers
  const shareToWhatsApp = () => {
    incrementShare();
    const text = encodeURIComponent(`${message} ${url}`);
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  const shareToTwitter = () => {
    incrementShare();
    const text = encodeURIComponent(message);
    window.open(
      `https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(url)}`,
      '_blank',
    );
  };

  const shareToLinkedIn = () => {
    incrementShare();
    window.open(
      `https://linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      '_blank',
    );
  };

  const shareToFacebook = () => {
    incrementShare();
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      '_blank',
    );
  };

  const shareToTelegram = () => {
    incrementShare();
    window.open(
      `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(message)}`,
      '_blank',
    );
  };

  const copyLink = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setShares(s => s + 1);
    incrementShare();
    setTimeout(() => setCopied(false), 2000);
  };

  const showTwitter = ['article', 'tuto', 'avis', 'debat'].includes(type);
  const showLinkedIn = ['article', 'tuto'].includes(type);
  const showFacebook = ['article', 'avis', 'annonce'].includes(type);

  const tile =
    'group flex items-center gap-2.5 rounded-sm border px-4 py-3 text-sm font-medium transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

  const targets: { key: string; label: string; Icon: typeof MessageCircle; onClick: () => void }[] = [
    { key: 'whatsapp', label: 'WhatsApp', Icon: MessageCircle, onClick: shareToWhatsApp },
  ];
  if (showTwitter) targets.push({ key: 'twitter', label: 'Twitter', Icon: AtSign, onClick: shareToTwitter });
  if (showLinkedIn) targets.push({ key: 'linkedin', label: 'LinkedIn', Icon: Briefcase, onClick: shareToLinkedIn });
  if (showFacebook) targets.push({ key: 'facebook', label: 'Facebook', Icon: Users, onClick: shareToFacebook });
  targets.push({ key: 'telegram', label: 'Telegram', Icon: Send, onClick: shareToTelegram });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Partager"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-bg/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="animate-fadeInUp relative w-full max-w-md rounded-lg border border-line bg-surface-1 p-6 shadow-lg">
        {/* En-tête */}
        <div className="mb-6 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-sm bg-surface-2 text-accent">
              <Share2 aria-hidden="true" className="size-4" />
            </span>
            <div>
              <h2 className="text-h4 font-semibold text-ink">Partager</h2>
              <p className="text-xs text-ink-subtle">Faire connaître ce contenu</p>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="flex size-8 items-center justify-center rounded-sm text-ink-subtle transition-colors duration-150 hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>

        {/* Aperçu */}
        <div className="mb-6 flex gap-3 rounded-md border border-line bg-surface-2 p-3">
          {coverImage ? (
            // eslint-disable-next-line @next/next/no-img-element -- vignette distante de 64 px : l'optimiseur n'apporte rien
            <img
              src={coverImage}
              alt={title}
              className="size-16 shrink-0 rounded-sm object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <span className="flex size-16 shrink-0 items-center justify-center rounded-sm bg-surface-3 text-ink-subtle">
              <FileText aria-hidden="true" className="size-6" />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-sm font-semibold text-ink">{title}</p>
            {meta && (meta.difficulty || meta.price || meta.readTime) ? (
              <p className="mt-1 truncate text-xs text-ink-subtle">
                {[meta.difficulty, meta.price ? `${meta.price}€` : null, meta.readTime]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            ) : null}
            <p className="mt-1 truncate text-xs text-ink-subtle">{url}</p>
          </div>
        </div>

        {/* URL */}
        <div className="mb-6 flex items-center gap-2 rounded-sm border border-line bg-surface-2 px-3 py-2">
          <Link2 aria-hidden="true" className="size-4 shrink-0 text-ink-subtle" />
          <label htmlFor="share-url" className="sr-only">
            Lien à partager
          </label>
          <input
            id="share-url"
            type="text"
            value={url}
            readOnly
            className="min-w-0 flex-1 bg-transparent text-sm text-ink-muted outline-none"
          />
          <button
            type="button"
            onClick={copyLink}
            className={cn(
              'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-sm border px-3 text-xs font-medium transition-colors duration-150',
              copied
                ? 'border-accent/40 text-accent'
                : 'border-line text-ink-muted hover:border-line-strong hover:text-ink',
            )}
          >
            {copied ? (
              <Check aria-hidden="true" className="size-3.5" />
            ) : (
              <Link2 aria-hidden="true" className="size-3.5" />
            )}
            {copied ? 'Copié' : 'Copier'}
          </button>
        </div>

        {/* Cibles */}
        <div className="mb-6">
          <p className="mb-3 text-xs font-medium text-ink-subtle">Partager sur</p>
          <div className="grid grid-cols-2 gap-3">
            {targets.map(({ key, label, Icon, onClick }) => (
              <button
                key={key}
                type="button"
                onClick={onClick}
                className={cn(tile, 'border-line text-ink-muted hover:border-line-strong hover:text-ink')}
              >
                <Icon aria-hidden="true" className="size-4" />
                {label}
              </button>
            ))}

            <button
              type="button"
              onClick={copyLink}
              className={cn(
                tile,
                copied ? 'border-accent/40 text-accent' : 'border-line text-ink-muted hover:border-line-strong hover:text-ink',
              )}
            >
              {copied ? (
                <Check aria-hidden="true" className="size-4" />
              ) : (
                <Link2 aria-hidden="true" className="size-4" />
              )}
              {copied ? 'Copié' : 'Lien'}
            </button>
          </div>
        </div>

        {/* Compteur */}
        {shares > 0 ? (
          <p className="rounded-sm border border-line bg-surface-2 p-3 text-center text-xs tabular-nums text-ink-muted">
            Déjà partagé {shares.toLocaleString()} fois
          </p>
        ) : null}
      </div>
    </div>
  );
}
