import * as React from 'react';
import { cn } from '@/lib/utils';

export interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

/**
 * Tête de section éditoriale : filet + surtitre + titre display + action alignée à droite.
 * Trois niveaux de hiérarchie maximum (surtitre, titre, description).
 */
export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn('flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="max-w-2xl">
        {eyebrow ? (
          <div className="mb-3 flex items-center gap-2.5">
            <span aria-hidden="true" className="h-px w-6 bg-accent" />
            <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-accent">
              {eyebrow}
            </span>
          </div>
        ) : null}
        <h2 className="text-h2 font-semibold leading-[1.1] text-ink">{title}</h2>
        {description ? (
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-ink-muted">{description}</p>
        ) : null}
      </div>
      {action ? <div className="flex shrink-0 items-center gap-3">{action}</div> : null}
    </div>
  );
}
