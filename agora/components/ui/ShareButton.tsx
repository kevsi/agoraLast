'use client';

import React, { useState } from 'react';
import { Share2 } from 'lucide-react';
import SharePanel from './SharePanel';
import { buttonStyles } from './button-styles';
import { cn } from '@/lib/utils';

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
  const [shares] = useState(sharesCount);

  const isSmall = size === 'sm';

  return (
    <>
      <button
        type="button"
        onClick={() => setShowPanel(true)}
        aria-label="Partager"
        title="Partager"
        className={cn(
          buttonStyles('secondary', 'md'),
          isSmall && 'w-9 gap-0 px-0',
        )}
      >
        <Share2 aria-hidden="true" className="size-4" />
        {!isSmall && <span>Partager</span>}
        {!isSmall && shares > 0 && (
          <span className="ml-1 text-xs tabular-nums text-ink-subtle">
            {shares > 999 ? `${Math.floor(shares / 1000)}k` : shares}
          </span>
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
