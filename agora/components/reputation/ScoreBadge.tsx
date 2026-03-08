'use client';
import React from 'react';

interface ScoreBadgeProps {
  score: number;
  badges?: string[];
  size?: 'sm' | 'md' | 'lg';
}

const BADGE_CONFIG: Record<string, { emoji: string; label: string; color: string }> = {
  'Nouveau': { emoji: '🌱', label: 'Nouveau', color: 'from-green-500 to-green-600' },
  'Contributeur': { emoji: '✍️', label: 'Contributeur', color: 'from-blue-500 to-blue-600' },
  'Actif': { emoji: '⚡', label: 'Actif', color: 'from-yellow-500 to-yellow-600' },
  'Expert': { emoji: '🎯', label: 'Expert', color: 'from-purple-500 to-purple-600' },
  'Légende': { emoji: '👑', label: 'Légende', color: 'from-red-500 to-red-600' },
  'Auteur': { emoji: '📝', label: 'Auteur', color: 'from-cyan-500 to-cyan-600' },
  'Prolifique': { emoji: '🔥', label: 'Prolifique', color: 'from-orange-500 to-orange-600' },
  'Populaire': { emoji: '⭐', label: 'Populaire', color: 'from-pink-500 to-pink-600' },
  'Viral': { emoji: '🚀', label: 'Viral', color: 'from-indigo-500 to-indigo-600' },
};

const getSizeClasses = (size: string) => {
  switch (size) {
    case 'sm':
      return { circle: 'w-10 h-10', text: 'text-xs', emoji: 'text-lg' };
    case 'lg':
      return { circle: 'w-20 h-20', text: 'text-xl', emoji: 'text-3xl' };
    default:
      return { circle: 'w-14 h-14', text: 'text-base', emoji: 'text-2xl' };
  }
};

export const ScoreBadge: React.FC<ScoreBadgeProps> = ({ score, badges = [], size = 'md' }) => {
  const sizeClasses = getSizeClasses(size);
  
  // Get the highest badge
  const highestBadge = badges.length > 0 ? badges[badges.length - 1] : null;
  const badgeConfig = highestBadge ? BADGE_CONFIG[highestBadge] : null;

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Main Score Circle */}
      <div className={`relative ${sizeClasses.circle} bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg`}>
        <div className={`${sizeClasses.text} font-bold text-gray-900`}>
          {Math.min(score, 999)}
        </div>
        {/* Animated flame */}
        {score > 0 && <div className="absolute -top-2 -right-2 animate-bounce text-lg">🔥</div>}
      </div>

      {/* Primary Badge */}
      {badgeConfig && (
        <div className={`px-2 py-1 rounded-full text-white text-xs font-semibold bg-gradient-to-r ${badgeConfig.color} flex items-center gap-1`}>
          <span>{badgeConfig.emoji}</span>
          <span>{badgeConfig.label}</span>
        </div>
      )}
    </div>
  );
};

export default ScoreBadge;
