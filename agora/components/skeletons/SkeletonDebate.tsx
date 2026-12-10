'use client';

export function SkeletonDebate() {
  return (
    <div className="w-full animate-pulse rounded-md border border-line bg-surface-1 p-6">
      <div className="mb-5 space-y-2">
        <div className="h-5 w-full rounded-xs bg-surface-3" />
        <div className="h-5 w-4/5 rounded-xs bg-surface-3" />
      </div>

      <div className="mb-5">
        <div className="h-1.5 w-full rounded-full bg-surface-3" />
        <div className="mt-3 flex justify-between">
          <div className="h-3 w-20 rounded-xs bg-surface-3" />
          <div className="h-3 w-20 rounded-xs bg-surface-3" />
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-line pt-4">
        <div className="h-3 w-24 rounded-xs bg-surface-3" />
        <div className="h-3 w-20 rounded-xs bg-surface-3" />
      </div>
    </div>
  );
}
