'use client';
import React from 'react';
import { Crown, Flame } from 'lucide-react';

interface ScoreBadgeProps {
  score: number;
  badges?: string[];
  size?: 'sm' | 'md' | 'lg';
}

const getSizeClasses = (size: string) => {
  switch (size) {
    case 'sm':
      return { circle: 'size-10', text: 'text-xs', icon: 'size-3.5' };
    case 'lg':
      return { circle: 'size-20', text: 'text-xl', icon: 'size-5' };
    default:
      return { circle: 'size-14', text: 'text-base', icon: 'size-4' };
  }
};

/**
 * Disque de réputation. La version précédente empilait un dégradé jaune/orange, une flamme en
 * emoji et un second dégradé par palier : tout vient des tokens désormais (disque laiton,
 * pastille de palier neutre + icône `lucide-react`).
 */
export const ScoreBadge: React.FC<ScoreBadgeProps> = ({ score, badges = [], size = 'md' }) => {
  const sizeClasses = getSizeClasses(size);
  const highestBadge = badges.length > 0 ? badges[badges.length - 1] : null;

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={`relative flex items-center justify-center rounded-full bg-accent shadow-md ${sizeClasses.circle}`}
      >
        <span className={`font-semibold tabular-nums text-accent-ink ${sizeClasses.text}`}>
          {Math.min(score, 999)}
        </span>
        {score > 0 && (
          <span className="absolute -right-2 -top-2 rounded-full border border-line bg-surface-2 p-1">
            <Flame aria-hidden="true" className={`text-zone-forum ${sizeClasses.icon}`} />
          </span>
        )}
      </div>

      {highestBadge && (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-2 py-1 text-xs font-semibold text-accent">
          <Crown aria-hidden="true" className="size-3.5" />
          {highestBadge}
        </span>
      )}
    </div>
  );
};

export default ScoreBadge;
