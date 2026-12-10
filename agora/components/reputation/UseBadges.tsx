'use client';
import React from 'react';
import { Badge, type BadgeProps } from '../ui/Badge';

export interface UseBadgesProps {
  badges: Array<{ label: string; color?: string }>;
}

const COLORS: BadgeProps['color'][] = ['red', 'green', 'yellow', 'blue', 'purple', 'gray'];

/** Validation d'entrée : une couleur inconnue retombe sur le neutre, pas sur un `any`. */
function toColor(value?: string): BadgeProps['color'] {
  return COLORS.includes(value as BadgeProps['color'])
    ? (value as BadgeProps['color'])
    : 'gray';
}

export const UseBadges: React.FC<UseBadgesProps> = ({ badges }) => {
  return (
    <div className="flex flex-wrap gap-2">
      {badges.map((b, idx) => (
        <Badge key={idx} color={toColor(b.color)}>
          {b.label}
        </Badge>
      ))}
    </div>
  );
};

export default UseBadges;
