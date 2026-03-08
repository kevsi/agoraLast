'use client';

import React, { useState, useEffect } from 'react';
import { articlesAPI, annoncesAPI, forumAPI } from '@/lib/api';
import { toast } from 'sonner';

type ShareType = 'article' | 'tuto' | 'avis' | 'annonce' | 'debat' | 'dossier';

interface SharePanelProps {
  type: ShareType;
  id: string;
  title: string;
  slug?: string;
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

export default function SharePanel({
  type,
  id,
  title,
  slug,
  excerpt,
  coverImage,
  meta,
  sharesCount = 0,
  onClose,
  commentId,
}: SharePanelProps) {
  const [shares, setShares] = useState(sharesCount);
  const [copied, setCopied] = useState(false);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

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
  const generateMessage = () => {
    switch (type) {
      case 'article':
        return `"${title}" — à lire sur AGORA`;
      case 'tuto':
        return `📚 Tuto : ${title}${meta?.difficulty ? ` (${meta.difficulty}` : ''}${meta?.readTime ? ` · ${meta.readTime})` : ')'}`;
      case 'avis':
        const votesInfo = meta?.votesCount ? ` — ${meta.votesCount} votes` : '';
        return `💬 Avis : ${title}${votesInfo}`;
      case 'annonce':
        let annonceMsg = `📢 ${title}`;
        if (meta?.price) annonceMsg += ` · ${meta.price}€`;
        if (meta?.location) annonceMsg += ` à ${meta.location}`;
        return annonceMsg;
      case 'debat':
        const pourPct = meta?.pourPercent ?? 50;
        const contrePct = 100 - pourPct;
        return `🔥 ${pourPct}% Pour vs ${contrePct}% Contre — ${meta?.votesCount ?? 0} votes`;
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
      '_blank'
    );
  };

  const shareToLinkedIn = () => {
    incrementShare();
    window.open(
      `https://linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      '_blank'
    );
  };

  const shareToFacebook = () => {
    incrementShare();
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      '_blank'
    );
  };

  const shareToTelegram = () => {
    incrementShare();
    window.open(
      `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(message)}`,
      '_blank'
    );
  };

  const copyLink = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setShares(s => s + 1);
    incrementShare();
    setTimeout(() => setCopied(false), 2000);
  };

  let showTwitter = ['article', 'tuto', 'avis', 'debat'].includes(type);
  let showLinkedIn = ['article', 'tuto'].includes(type);
  let showFacebook = ['article', 'avis', 'annonce'].includes(type);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={onClose}>
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur"
        onClick={onClose}
      />
      <div
        className="relative w-full max-w-sm rounded-2xl border border-[#1a1a1a] bg-[#0f0f0f] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        style={{
          animation: 'scaleIn 0.2s ease-out',
        }}
      >
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-syne text-xl font-800 text-white">Partager</h2>
          <button
            onClick={onClose}
            className="text-[#6b7280] hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Preview Card */}
        <div className="mb-6 flex gap-3 rounded-lg bg-[#0a0a0a] p-3 border border-[#1a1a1a]">
          {coverImage && (
            <img
              src={coverImage}
              alt={title}
              className="w-15 h-15 rounded object-cover flex-shrink-0"
            />
          )}
          <div className="min-w-0 flex-1">
            <p className="font-medium text-white truncate text-sm">{title}</p>
            {meta && (
              <p className="text-xs text-[#6b7280] truncate mt-1">
                {meta.difficulty && `${meta.difficulty} · `}
                {meta.price && `${meta.price}€ · `}
                {meta.readTime}
              </p>
            )}
          </div>
        </div>

        {/* URL Input */}
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-[#1f1f1f] bg-[#141414] px-3 py-2">
          <input
            type="text"
            value={url}
            readOnly
            className="flex-1 bg-transparent text-sm text-[#9ca3af] outline-none"
          />
          <button
            onClick={copyLink}
            className="text-xs font-medium text-[#facc15] hover:text-[#fbbf24] transition"
          >
            {copied ? '✓' : 'Copier'}
          </button>
        </div>

        {/* Share Buttons */}
        <div className="mb-6 grid grid-cols-2 gap-2">
          {/* WhatsApp */}
          <button
            onClick={shareToWhatsApp}
            className="flex items-center gap-2 rounded-lg border border-[#25D366]/20 bg-[#25D366]/5 px-3 py-2 text-xs font-medium text-[#25D366] hover:bg-[#25D366]/10 transition"
          >
            <span>💬</span> WhatsApp
          </button>

          {/* Copy (always show, second priority after WhatsApp) */}
          <button
            onClick={copyLink}
            className="flex items-center gap-2 rounded-lg border border-[#facc15]/20 bg-[#facc15]/5 px-3 py-2 text-xs font-medium text-[#facc15] hover:bg-[#facc15]/10 transition"
          >
            <span>🔗</span> {copied ? 'Copié!' : 'Copier'}
          </button>

          {/* Twitter */}
          {showTwitter && (
            <button
              onClick={shareToTwitter}
              className="flex items-center gap-2 rounded-lg border border-[#1DA1F2]/20 bg-[#1DA1F2]/5 px-3 py-2 text-xs font-medium text-[#1DA1F2] hover:bg-[#1DA1F2]/10 transition"
            >
              <span>𝕏</span> Twitter
            </button>
          )}

          {/* LinkedIn */}
          {showLinkedIn && (
            <button
              onClick={shareToLinkedIn}
              className="flex items-center gap-2 rounded-lg border border-[#0A66C2]/20 bg-[#0A66C2]/5 px-3 py-2 text-xs font-medium text-[#0A66C2] hover:bg-[#0A66C2]/10 transition"
            >
              <span>💼</span> LinkedIn
            </button>
          )}

          {/* Facebook */}
          {showFacebook && (
            <button
              onClick={shareToFacebook}
              className="flex items-center gap-2 rounded-lg border border-[#1877F2]/20 bg-[#1877F2]/5 px-3 py-2 text-xs font-medium text-[#1877F2] hover:bg-[#1877F2]/10 transition"
            >
              <span>f</span> Facebook
            </button>
          )}

          {/* Telegram */}
          <button
            onClick={shareToTelegram}
            className="flex items-center gap-2 rounded-lg border border-[#2AABEE]/20 bg-[#2AABEE]/5 px-3 py-2 text-xs font-medium text-[#2AABEE] hover:bg-[#2AABEE]/10 transition"
          >
            <span>✈️</span> Telegram
          </button>
        </div>

        {/* Share Count */}
        {shares > 0 && (
          <div className="text-center text-xs text-[#6b7280]">
            Partagé {shares.toLocaleString()} fois
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes scaleIn {
          from {
            transform: scale(0.95);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
