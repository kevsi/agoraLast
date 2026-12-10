'use client';

import { TriangleAlert } from 'lucide-react';
import { buttonStyles } from './button-styles';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  message = 'Une erreur est survenue. Veuillez réessayer.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-md border border-zone-pulse/30 bg-zone-pulse/5 px-4 py-16 text-center">
      <TriangleAlert aria-hidden="true" className="mb-6 size-10 text-zone-pulse" />
      <h2 className="mb-2 text-h3 font-semibold text-ink">Erreur</h2>
      <p className="mb-6 max-w-md text-sm text-ink-muted">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className={buttonStyles('secondary', 'md')}>
          Réessayer
        </button>
      )}
    </div>
  );
}
