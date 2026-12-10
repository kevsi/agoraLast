'use client';
import React from 'react';
import { ThumbsDown, ThumbsUp } from 'lucide-react';

export interface ConfrontationProps {
  left: string;
  right: string;
}

export const Confrontation: React.FC<ConfrontationProps> = ({ left, right }) => {
  return (
    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-surface-2 p-4">
        <h5 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-ink">
          <ThumbsUp aria-hidden="true" className="size-4 text-accent" />
          Pour
        </h5>
        <p className="text-sm text-ink-muted">{left}</p>
      </div>
      <div className="rounded-sm border border-line bg-surface-2 p-4">
        <h5 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-ink">
          <ThumbsDown aria-hidden="true" className="size-4 text-ink-subtle" />
          Contre
        </h5>
        <p className="text-sm text-ink-muted">{right}</p>
      </div>
    </div>
  );
};

export default Confrontation;
