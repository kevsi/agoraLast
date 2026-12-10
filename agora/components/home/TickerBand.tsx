'use client';
import React from 'react';
import { Bell, ChartColumn, Flame, Megaphone, PartyPopper, Star } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/** Chaque entrée porte son icône lucide : aucun emoji dans un bandeau. */
const items: { Icon: LucideIcon; label: string }[] = [
  { Icon: Bell, label: 'Nouvelle version disponible' },
  { Icon: PartyPopper, label: 'Forum atteint 10k membres' },
  { Icon: Megaphone, label: 'Prochain débat : IA vs Humain' },
  { Icon: Star, label: 'Article du jour : "L\'avenir du travail"' },
  { Icon: Flame, label: 'Chaos Board ouvert aux propositions' },
  { Icon: ChartColumn, label: '1500 nouveaux membres ce mois-ci' },
];

export const TickerBand: React.FC = () => {
  return (
    <div className="overflow-hidden border-y border-line bg-surface-1 py-3">
      <div className="flex animate-ticker">
        {[...items, ...items].map(({ Icon, label }, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-2 whitespace-nowrap px-8 text-sm font-medium text-ink-muted"
          >
            <Icon aria-hidden="true" className="size-3.5 text-accent" />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
};

export default TickerBand;
