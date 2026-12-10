'use client';

import type { LucideIcon } from 'lucide-react';
import { SearchX } from 'lucide-react';
import { buttonStyles } from './button-styles';

interface EmptyStateProps {
  /** Icône du thème. Le thème n'utilise pas d'emoji. */
  icon?: LucideIcon;
  /**
   * @deprecated Le design system n'utilise plus d'emoji comme icône : la prop est acceptée
   * pour ne casser aucun appelant, mais ignorée à l'affichage.
   */
  emoji?: string;
  title: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export function EmptyState({
  icon: Icon = SearchX,
  title,
  subtitle,
  ctaLabel,
  ctaHref,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
      <Icon aria-hidden="true" className="mb-6 size-10 text-ink-subtle" />
      <h2 className="mb-2 text-h3 font-semibold text-ink">{title}</h2>
      {subtitle && <p className="mb-6 max-w-md text-sm text-ink-muted">{subtitle}</p>}
      {ctaLabel && ctaHref && (
        <a href={ctaHref} className={buttonStyles('primary', 'md')}>
          {ctaLabel}
        </a>
      )}
    </div>
  );
}
