'use client';

import React from 'react';
import { useToast, ToastType, Toast } from '@/context/ToastContext';

export function ToastContainer() {
  const { toasts, removeToast } = useToast();

  const bgColor: Record<ToastType, string> = {
    success: 'bg-green-500/20 border-green-500/50 text-green-100',
    error: 'bg-red-500/20 border-red-500/50 text-red-100',
    info: 'bg-blue-500/20 border-blue-500/50 text-blue-100',
    warning: 'bg-yellow-500/20 border-yellow-500/50 text-yellow-100',
  };

  const icons: Record<ToastType, string> = {
    success: '✓',
    error: '✕',
    info: 'ⓘ',
    warning: '⚠',
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 space-y-3 max-w-sm">
      {toasts.map((toast: Toast) => (
        <div
          key={toast.id}
          className={`px-6 py-4 rounded-lg border backdrop-blur-md flex items-center justify-between animate-slide-up ${bgColor[toast.type]}`}
        >
          <div className="flex items-center gap-3">
            <span className="text-lg">{icons[toast.type]}</span>
            <p className="text-sm font-medium">{toast.message}</p>
          </div>
          <button
            onClick={() => removeToast(toast.id)}
            className="ml-4 text-lg hover:opacity-70 transition-opacity"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
