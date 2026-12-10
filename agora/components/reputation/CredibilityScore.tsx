'use client';
import React from 'react';
import { cn } from '@/lib/utils';

interface CredibilityScoreProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
}

const getSizeClasses = (size: string) => {
  switch (size) {
    case 'sm':
      return { circle: 'size-14', score: 'text-sm', label: 'text-xs' };
    case 'lg':
      return { circle: 'size-20', score: 'text-h3', label: 'text-sm' };
    default:
      return { circle: 'size-16', score: 'text-h4', label: 'text-xs' };
  }
};

/**
 * Fiabilité d'une source, lisible en un regard : un anneau dont la couleur
 * vient des tokens de zone, jamais d'un dégradé néon, et aucune emoji.
 */
const getCredibilityInfo = (score: number) => {
  if (score >= 80) return { label: 'Très fiable', ring: 'border-zone-place' };
  if (score >= 60) return { label: 'Fiable', ring: 'border-zone-savoir' };
  return { label: 'À vérifier', ring: 'border-zone-forum' };
};

export const CredibilityScore: React.FC<CredibilityScoreProps> = ({ score, size = 'md' }) => {
  const sizeClasses = getSizeClasses(size);
  const info = getCredibilityInfo(score);

  return (
    <div className="flex items-center gap-3">
      <div
        className={cn(
          'flex shrink-0 flex-col items-center justify-center rounded-full border-2 bg-surface-2',
          sizeClasses.circle,
          info.ring,
        )}
      >
        <span className={cn('font-semibold tabular-nums leading-none text-ink', sizeClasses.score)}>{score}</span>
        <span className="mt-0.5 text-[0.625rem] leading-none text-ink-subtle">/ 100</span>
      </div>
      <span className={cn('font-medium text-ink-muted', sizeClasses.label)}>{info.label}</span>
    </div>
  );
};
