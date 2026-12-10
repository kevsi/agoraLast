'use client';

export function SkeletonAnnonce() {
  return (
    <div className="animate-pulse rounded-md border border-line bg-surface-1 p-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="h-3 w-16 rounded-xs bg-surface-3" />
        <div className="size-4 rounded-xs bg-surface-3" />
      </div>

      <div className="mb-5 space-y-2">
        <div className="h-4 w-full rounded-xs bg-surface-3" />
        <div className="h-4 w-4/5 rounded-xs bg-surface-3" />
      </div>

      <div className="flex gap-4">
        <div className="h-3 w-24 rounded-xs bg-surface-3" />
        <div className="h-3 w-16 rounded-xs bg-surface-3" />
      </div>
    </div>
  );
}
