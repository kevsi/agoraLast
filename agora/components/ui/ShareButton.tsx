'use client';

import React, { useState } from 'react';
import SharePanel from './SharePanel';

type ShareType = 'article' | 'tuto' | 'avis' | 'annonce' | 'debat' | 'dossier';
type ShareButtonSize = 'sm' | 'md';

interface ShareButtonProps {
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
  size?: ShareButtonSize;
  commentId?: string;
}

export default function ShareButton({
  type,
  id,
  title,
  slug,
  excerpt,
  coverImage,
  meta,
  sharesCount = 0,
  size = 'md',
  commentId,
}: ShareButtonProps) {
  const [showPanel, setShowPanel] = useState(false);
  const [shares, setShares] = useState(sharesCount);
  const [isHovered, setIsHovered] = useState(false);

  const isSmall = size === 'sm';

  return (
    <>
      <button
        onClickCapture={() => setShowPanel(true)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`
          relative flex items-center gap-2 text-gray-400 hover:text-white
          transition-all duration-300 rounded-xl
          ${isSmall 
            ? 'p-2 hover:bg-gradient-to-r hover:from-yellow-400/20 hover:to-yellow-500/20 hover:border-yellow-400/30 border border-transparent' 
            : 'px-4 py-2.5 bg-gradient-to-r from-gray-800/50 to-gray-900/50 hover:from-yellow-400/20 hover:to-yellow-500/20 border border-gray-700/50 hover:border-yellow-400/30'
          }
          ${isHovered ? 'scale-105 shadow-lg shadow-yellow-400/10' : 'scale-100'}
        `}
        title="Partager cet article"
      >
        {/* Icône animée */}
        <span className={`text-lg transition-transform duration-300 ${isHovered ? 'rotate-12 scale-110' : 'rotate-0 scale-100'}`}>
          �
        </span>
        
        {!isSmall && (
          <>
            <span className="font-medium text-sm">Partager</span>
            
            {/* Badge de partage avec animation */}
            {shares > 0 && (
              <span className="relative">
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></span>
                <span className="text-xs text-gray-500 font-medium">
                  {shares > 999 ? `${Math.floor(shares / 1000)}k` : shares}
                </span>
              </span>
            )}
            
            {/* Effet de brillance au hover */}
            {isHovered && (
              <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-yellow-400/20 to-transparent animate-pulse"></span>
            )}
          </>
        )}
      </button>

      {showPanel && (
        <SharePanel
          type={type}
          id={id}
          title={title}
          slug={slug}
          excerpt={excerpt}
          coverImage={coverImage}
          meta={meta}
          sharesCount={shares}
          onClose={() => setShowPanel(false)}
          commentId={commentId}
        />
      )}
    </>
  );
}
