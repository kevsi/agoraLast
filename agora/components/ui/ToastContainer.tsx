'use client';

import React from 'react';
import { Check, Info, TriangleAlert, X } from 'lucide-react';
import { useToast, ToastType, Toast } from '@/context/ToastContext';

export function ToastContainer() {
  const { toasts, removeToast } = useToast();

  /**
   * Une teinte par type, prise dans les tokens (le rouge du thème est `--pulse`, le vert `--place`).
   * Le texte reste `--ink` : les pastilles colorées portent la couleur, pas la lisibilité.
   */
  const tone: Record<ToastType, string> = {
    success: 'border-zone-place/30 bg-zone-place/15',
    error: 'border-zone-pulse/30 bg-zone-pulse/15',
    info: 'border-zone-savoir/30 bg-zone-savoir/15',
    warning: 'border-accent/30 bg-accent/15',
  };

  const accent: Record<ToastType, string> = {
    success: 'text-zone-place',
    error: 'text-zone-pulse',
    info: 'text-zone-savoir',
    warning: 'text-accent',
  };

  const icons: Record<ToastType, React.ReactNode> = {
    success: <Check aria-hidden="true" className="size-4" />,
    error: <X aria-hidden="true" className="size-4" />,
    info: <Info aria-hidden="true" className="size-4" />,
    warning: <TriangleAlert aria-hidden="true" className="size-4" />,
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm space-y-3">
      {toasts.map((toast: Toast) => (
        <div
          key={toast.id}
          className={`flex items-center justify-between rounded-md border px-6 py-4 text-ink backdrop-blur-md ${tone[toast.type]}`}
        >
          <div className="flex items-center gap-3">
            <span className={accent[toast.type]}>{icons[toast.type]}</span>
            <p className="text-sm font-medium">{toast.message}</p>
          </div>
          <button
            type="button"
            onClick={() => removeToast(toast.id)}
            aria-label="Fermer la notification"
            className="ml-4 text-ink-subtle transition-colors duration-150 hover:text-ink"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
