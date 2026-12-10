'use client';

export function SkeletonArticleCard() {
  return (
    <div className="flex flex-1 animate-pulse flex-col justify-end rounded-md border border-line bg-surface-2 p-6">
      <div className="mb-3 h-5 w-16 rounded-xs bg-surface-3" />
      <div className="mb-4 space-y-2">
        <div className="h-4 w-full rounded-xs bg-surface-3" />
        <div className="h-4 w-4/5 rounded-xs bg-surface-3" />
      </div>
      <div className="flex items-center gap-2">
        <div className="h-3 w-20 rounded-xs bg-surface-3" />
        <div className="h-3 w-24 rounded-xs bg-surface-3" />
      </div>
    </div>
  );
}

export function SkeletonArticleCardLarge() {
  return (
    <div className="h-[26rem] animate-pulse rounded-md border border-line bg-surface-2 p-8">
      <div className="flex h-full flex-col justify-end">
        <div className="mb-4 h-5 w-20 rounded-xs bg-surface-3" />
        <div className="mb-4 space-y-2">
          <div className="h-6 w-full rounded-xs bg-surface-3" />
          <div className="h-6 w-4/5 rounded-xs bg-surface-3" />
        </div>
        <div className="flex items-center gap-3">
          <div className="h-4 w-24 rounded-xs bg-surface-3" />
          <div className="h-4 w-32 rounded-xs bg-surface-3" />
        </div>
      </div>
    </div>
  );
}
