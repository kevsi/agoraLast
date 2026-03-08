'use client';
import React, { useState } from 'react';

interface UserBadgesProps {
  badges: string[];
  score: number;
}

const BADGE_CONFIG: Record<string, { emoji: string; label: string; color: string; required: number }> = {
  'Nouveau': { emoji: '🌱', label: 'Nouveau', color: 'from-green-500', required: 10 },
  'Contributeur': { emoji: '✍️', label: 'Contributeur', color: 'from-blue-500', required: 50 },
  'Actif': { emoji: '⚡', label: 'Actif', color: 'from-yellow-500', required: 150 },
  'Expert': { emoji: '🎯', label: 'Expert', color: 'from-purple-500', required: 300 },
  'Légende': { emoji: '👑', label: 'Légende', color: 'from-red-500', required: 500 },
  'Auteur': { emoji: '📝', label: 'Auteur', color: 'from-cyan-500', required: 1 },
  'Prolifique': { emoji: '🔥', label: 'Prolifique', color: 'from-orange-500', required: 1 },
  'Populaire': { emoji: '⭐', label: 'Populaire', color: 'from-pink-500', required: 1 },
  'Viral': { emoji: '🚀', label: 'Viral', color: 'from-indigo-500', required: 1 },
};

const ALL_BADGES = Object.keys(BADGE_CONFIG);

export const UserBadges: React.FC<UserBadgesProps> = ({ badges, score }) => {
  const [hoveredBadge, setHoveredBadge] = useState<string | null>(null);

  return (
    <div className="w-full">
      <h3 className="text-sm font-semibold text-gray-300 mb-3">Badges</h3>
      
      <div className="grid grid-cols-3 gap-2">
        {ALL_BADGES.map((badgeName) => {
          const config = BADGE_CONFIG[badgeName];
          const isEarned = badges.includes(badgeName);
          const meetsRequirement = score >= config.required;

          return (
            <div
              key={badgeName}
              className="relative"
              onMouseEnter={() => setHoveredBadge(badgeName)}
              onMouseLeave={() => setHoveredBadge(null)}
            >
              <div
                className={`p-3 rounded-lg flex flex-col items-center justify-center transition-all cursor-help ${
                  isEarned
                    ? `bg-gradient-to-br ${config.color} to-gray-900 scale-110`
                    : 'bg-gray-800 opacity-40'
                }`}
              >
                <div className={`text-2xl ${!isEarned && 'grayscale'}`}>
                  {config.emoji}
                </div>
                <div className={`text-xs font-semibold mt-1 text-center ${isEarned ? 'text-white' : 'text-gray-500'}`}>
                  {config.label}
                </div>
              </div>

              {/* Tooltip */}
              {hoveredBadge === badgeName && (
                <div className="absolute bottom-full left-0 mb-2 p-2 bg-gray-950 border border-gray-700 rounded text-xs text-gray-300 whitespace-nowrap z-10 pointer-events-none">
                  <div>{config.label}</div>
                  <div className="text-gray-500">Score: {config.required}+</div>
                  {!isEarned && meetsRequirement && (
                    <div className="text-yellow-400 text-xs mt-1">✨ Débloqué!</div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
