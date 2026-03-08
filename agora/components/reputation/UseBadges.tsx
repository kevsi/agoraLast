import React from 'react';
import { Badge } from '../ui/Badge';

export interface UseBadgesProps {
  badges: Array<{ label: string; color?: string }>;
}

export const UseBadges: React.FC<UseBadgesProps> = ({ badges }) => {
  return (
    <div className="flex flex-wrap gap-2">
      {badges.map((b, idx) => (
        <Badge key={idx} color={b.color as any}> {b.label} </Badge>
      ))}
    </div>
  );
};

export default UseBadges;
