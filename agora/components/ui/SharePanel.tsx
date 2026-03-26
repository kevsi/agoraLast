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

  const showTwitter = ['article', 'tuto', 'avis', 'debat'].includes(type);
  const showLinkedIn = ['article', 'tuto'].includes(type);
  const showFacebook = ['article', 'avis', 'annonce'].includes(type);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={onClose}>
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className="relative w-full max-w-md rounded-2xl border border-gray-800/50 bg-gradient-to-br from-gray-900 to-gray-950 p-6 shadow-2xl shadow-black/50"
        onClick={(e) => e.stopPropagation()}
        style={{
          animation: 'scaleIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
      >
        {/* Header avec icône */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-400 to-yellow-500 flex items-center justify-center shadow-lg shadow-yellow-400/20">
              <span className="text-lg">🚀</span>
            </div>
            <div>
              <h2 className="font-bold text-xl text-white">Partager</h2>
              <p className="text-xs text-gray-500">Faire connaître cet article</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-gray-500 hover:text-white hover:bg-gray-800/50 transition-all duration-200 flex items-center justify-center"
          >
            ✕
          </button>
        </div>

        {/* Preview Card améliorée */}
        <div className="mb-6 flex gap-3 rounded-xl bg-gradient-to-r from-gray-800/30 to-gray-900/30 p-4 border border-gray-700/50 backdrop-blur-sm">
          {coverImage ? (
            <img
              src={coverImage}
              alt={title}
              className="w-16 h-16 rounded-lg object-cover flex-shrink-0 shadow-lg"
            />
          ) : (
            <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-yellow-400/20 to-yellow-500/20 flex items-center justify-center flex-shrink-0">
              <span className="text-2xl">📄</span>
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-white text-sm line-clamp-2">{title}</p>
            {meta && (
              <p className="text-xs text-gray-400 truncate mt-1">
                {meta.difficulty && `📊 ${meta.difficulty} · `}
                {meta.price && `💰 ${meta.price}€ · `}
                {meta.readTime && `⏱️ ${meta.readTime}`}
              </p>
            )}
            <p className="text-xs text-yellow-400/60 mt-1">🔗 {url.slice(0, 40)}...</p>
          </div>
        </div>

        {/* URL Input avec design moderne */}
        <div className="mb-6 relative">
          <div className="flex items-center gap-2 rounded-xl border border-gray-700/50 bg-gray-800/30 px-4 py-3 backdrop-blur-sm">
            <span className="text-gray-500 text-sm">🔗</span>
            <input
              type="text"
              value={url}
              readOnly
              className="flex-1 bg-transparent text-sm text-gray-300 outline-none"
            />
            <button
              onClick={copyLink}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                copied 
                  ? 'bg-green-500/20 text-green-400 border border-green-400/30' 
                  : 'bg-yellow-400/20 text-yellow-400 border border-yellow-400/30 hover:bg-yellow-400/30'
              }`}
            >
              {copied ? '✓ Copié!' : '📋 Copier'}
            </button>
          </div>
        </div>

        {/* Share Buttons avec design moderne */}
        <div className="mb-6">
          <p className="text-xs text-gray-500 mb-3 font-medium">Partager sur</p>
          <div className="grid grid-cols-2 gap-3">
            {/* WhatsApp */}
            <button
              onClick={shareToWhatsApp}
              className="group flex items-center gap-3 rounded-xl border border-green-500/20 bg-gradient-to-r from-green-500/10 to-green-600/10 px-4 py-3 text-sm font-medium text-green-400 hover:from-green-500/20 hover:to-green-600/20 transition-all duration-200 hover:scale-105"
            >
              <span className="text-lg group-hover:scale-110 transition-transform">💬</span>
              <span>WhatsApp</span>
            </button>

            {/* Twitter/X */}
            {showTwitter && (
              <button
                onClick={shareToTwitter}
                className="group flex items-center gap-3 rounded-xl border border-blue-500/20 bg-gradient-to-r from-blue-500/10 to-blue-600/10 px-4 py-3 text-sm font-medium text-blue-400 hover:from-blue-500/20 hover:to-blue-600/20 transition-all duration-200 hover:scale-105"
              >
                <span className="text-lg group-hover:scale-110 transition-transform">𝕏</span>
                <span>Twitter</span>
              </button>
            )}

            {/* LinkedIn */}
            {showLinkedIn && (
              <button
                onClick={shareToLinkedIn}
                className="group flex items-center gap-3 rounded-xl border border-blue-600/20 bg-gradient-to-r from-blue-600/10 to-blue-700/10 px-4 py-3 text-sm font-medium text-blue-500 hover:from-blue-600/20 hover:to-blue-700/20 transition-all duration-200 hover:scale-105"
              >
                <span className="text-lg group-hover:scale-110 transition-transform">💼</span>
                <span>LinkedIn</span>
              </button>
            )}

            {/* Facebook */}
            {showFacebook && (
              <button
                onClick={shareToFacebook}
                className="group flex items-center gap-3 rounded-xl border border-blue-700/20 bg-gradient-to-r from-blue-700/10 to-blue-800/10 px-4 py-3 text-sm font-medium text-blue-600 hover:from-blue-700/20 hover:to-blue-800/20 transition-all duration-200 hover:scale-105"
              >
                <span className="text-lg group-hover:scale-110 transition-transform">f</span>
                <span>Facebook</span>
              </button>
            )}

            {/* Telegram */}
            <button
              onClick={shareToTelegram}
              className="group flex items-center gap-3 rounded-xl border border-sky-500/20 bg-gradient-to-r from-sky-500/10 to-sky-600/10 px-4 py-3 text-sm font-medium text-sky-400 hover:from-sky-500/20 hover:to-sky-600/20 transition-all duration-200 hover:scale-105"
            >
              <span className="text-lg group-hover:scale-110 transition-transform">✈️</span>
              <span>Telegram</span>
            </button>

            {/* Copy Link (toujours visible) */}
            <button
              onClick={copyLink}
              className={`group flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition-all duration-200 hover:scale-105 ${
                copied
                  ? 'border-green-400/30 bg-gradient-to-r from-green-400/10 to-green-500/10 text-green-400'
                  : 'border-yellow-400/30 bg-gradient-to-r from-yellow-400/10 to-yellow-500/10 text-yellow-400 hover:from-yellow-400/20 hover:to-yellow-500/20'
              }`}
            >
              <span className={`text-lg group-hover:scale-110 transition-transform ${copied ? 'animate-bounce' : ''}`}>
                {copied ? '✅' : '🔗'}
              </span>
              <span>{copied ? 'Copié!' : 'Lien'}</span>
            </button>
          </div>
        </div>

        {/* Share Count avec design moderne */}
        {shares > 0 && (
          <div className="text-center p-3 rounded-lg bg-gradient-to-r from-yellow-400/10 to-yellow-500/10 border border-yellow-400/20">
            <p className="text-xs text-yellow-400 font-medium">
              🚀 Déjà partagé {shares.toLocaleString()} fois
            </p>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes scaleIn {
          from {
            transform: scale(0.9);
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
