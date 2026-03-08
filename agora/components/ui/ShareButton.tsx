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

  const isSmall = size === 'sm';

  return (
    <>
      <button
        onClickCapture={() => setShowPanel(true)}
        className={`
          flex items-center gap-2 text-[#6b7280] hover:text-white 
          transition-colors rounded-lg
          ${isSmall ? 'p-1.5 hover:bg-[#1a1a1a]' : 'px-3 py-2 hover:bg-[#0a0a0a] border border-[#1f1f1f]'}
        `}
        title="Partager"
      >
        <span className="text-lg">🔗</span>
        {!isSmall && (
          <>
            <span className="font-medium text-sm">Partager</span>
            {shares > 0 && <span className="text-xs text-[#4b5563]">{shares}</span>}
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
