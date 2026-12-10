'use client';
import React, { useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Crown,
  Flame,
  FileText,
  PenLine,
  Rocket,
  Sprout,
  Star,
  Target,
  Zap,
} from 'lucide-react';

interface UserBadgesProps {
  badges: string[];
  score: number;
}

/**
 * Les neuf paliers, sans emoji ni dégradé : un nom, une icône `lucide-react` et le score requis.
 * Un palier obtenu = pastille laiton ; sinon pastille neutre atténuée.
 */
const BADGE_CONFIG: Record<string, { icon: LucideIcon; label: string; required: number }> = {
  Nouveau: { icon: Sprout, label: 'Nouveau', required: 10 },
  Contributeur: { icon: PenLine, label: 'Contributeur', required: 50 },
  Actif: { icon: Zap, label: 'Actif', required: 150 },
  Expert: { icon: Target, label: 'Expert', required: 300 },
  Légende: { icon: Crown, label: 'Légende', required: 500 },
  Auteur: { icon: FileText, label: 'Auteur', required: 1 },
  Prolifique: { icon: Flame, label: 'Prolifique', required: 1 },
  Populaire: { icon: Star, label: 'Populaire', required: 1 },
  Viral: { icon: Rocket, label: 'Viral', required: 1 },
};

const ALL_BADGES = Object.keys(BADGE_CONFIG);

export const UserBadges: React.FC<UserBadgesProps> = ({ badges, score }) => {
  const [hoveredBadge, setHoveredBadge] = useState<string | null>(null);

  return (
    <div className="w-full">
      <h3 className="mb-3 text-sm font-semibold text-ink-muted">Badges</h3>

      <div className="grid grid-cols-3 gap-2">
        {ALL_BADGES.map((badgeName) => {
          const config = BADGE_CONFIG[badgeName];
          const Icon = config.icon;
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
                className={`flex flex-col items-center justify-center rounded-md border p-3 transition-colors duration-150 ${
                  isEarned
                    ? 'border-accent/40 bg-accent/10'
                    : 'border-line bg-surface-2 opacity-45'
                }`}
              >
                <Icon
                  aria-hidden="true"
                  className={`size-5 ${isEarned ? 'text-accent' : 'text-ink-subtle'}`}
                />
                <span
                  className={`mt-1.5 text-center text-xs font-semibold ${
                    isEarned ? 'text-ink' : 'text-ink-subtle'
                  }`}
                >
                  {config.label}
                </span>
              </div>

              {hoveredBadge === badgeName && (
                <div className="pointer-events-none absolute bottom-full left-0 z-10 mb-2 whitespace-nowrap rounded-xs border border-line bg-surface-1 p-2 text-xs text-ink-muted shadow-md">
                  <div className="font-semibold text-ink">{config.label}</div>
                  <div className="tabular-nums text-ink-subtle">Score : {config.required}+</div>
                  {!isEarned && meetsRequirement && (
                    <div className="mt-1 text-accent">Débloqué</div>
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
