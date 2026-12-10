import React from 'react';
import { Skeleton } from '@/components/ui/Skeleton';

export default function ForumLoading() {
  return (
    <div className="space-y-8">
      <h1 className="text-h1 font-semibold leading-[1.1] text-ink">Débats</h1>
      <div className="grid gap-4 md:grid-cols-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="rounded-md border border-line bg-surface-1 p-4">
            <Skeleton className="mb-4 h-48 rounded-sm" />
            <Skeleton className="mb-3 h-6 w-3/4 rounded-sm" />
            <Skeleton className="h-4 w-1/2 rounded-sm" />
          </div>
        ))}
      </div>
    </div>
  );
}
