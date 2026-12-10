import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
  color?: 'red' | 'green' | 'yellow' | 'blue' | 'purple' | 'gray';
  className?: string;
}

/**
 * Pastilles de statut. L'API `color` est conservée (des appelants l'utilisent) mais les six
 * valeurs pointent vers les tokens du thème : plus aucune classe de couleur Tailwind en dur.
 * `--pulse` tient le rôle du rouge, `--place` du vert, `--accent` du jaune.
 */
const colorClasses: Record<string, string> = {
  red: 'border border-zone-pulse/30 bg-zone-pulse/15 text-zone-pulse',
  green: 'border border-zone-place/30 bg-zone-place/15 text-zone-place',
  yellow: 'border border-accent/30 bg-accent/15 text-accent',
  blue: 'border border-zone-savoir/30 bg-zone-savoir/15 text-zone-savoir',
  purple: 'border border-zone-avis/30 bg-zone-avis/15 text-zone-avis',
  gray: 'border border-line bg-surface-2 text-ink-muted',
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  color = 'gray',
  className = '',
  ...rest
}) => {
  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
        colorClasses[color]
      } ${className}`}
      {...rest}
    >
      {children}
    </span>
  );
};

export default Badge;
