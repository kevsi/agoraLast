'use client';
import React from 'react';

export interface DebatArgumentProps {
  author: string;
  text: string;
}

export const DebatArgument: React.FC<DebatArgumentProps> = ({ author, text }) => {
  return (
    <div className="mb-2 rounded-xs border border-line bg-surface-2 p-3">
      <span className="text-sm font-semibold text-ink">{author}</span>
      <p className="mt-1 text-sm text-ink-muted">{text}</p>
    </div>
  );
};

export default DebatArgument;
