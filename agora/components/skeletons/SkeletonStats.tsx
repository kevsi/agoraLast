'use client';

export function SkeletonStats() {
  return (
    <div className="grid grid-cols-3 gap-6 sm:gap-12">
      {[1, 2, 3].map((i) => (
        <div key={i} className="animate-pulse">
          <div className="mb-3 h-12 w-28 rounded-sm bg-surface-3 sm:h-16" />
          <div className="h-3 w-20 rounded-xs bg-surface-3" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonTrendingItem() {
  return (
    <div className="flex animate-pulse items-start gap-5 border-t border-line py-6 first:border-t-0 first:pt-0">
      <div className="w-10 shrink-0 text-3xl font-semibold text-ink/10">01</div>
      <div className="flex-1">
        <div className="mb-2 h-3 w-16 rounded-xs bg-surface-3" />
        <div className="mb-3 space-y-2">
          <div className="h-4 w-full rounded-xs bg-surface-3" />
          <div className="h-4 w-4/5 rounded-xs bg-surface-3" />
        </div>
        <div className="flex gap-2">
          <div className="h-3 w-24 rounded-xs bg-surface-3" />
          <div className="h-3 w-32 rounded-xs bg-surface-3" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonZoneCard() {
  return (
    <div className="flex h-56 animate-pulse flex-col justify-between rounded-md border border-line bg-surface-1 p-6">
      <div className="size-11 rounded-sm bg-surface-3" />
      <div>
        <div className="mb-2 h-5 w-20 rounded-xs bg-surface-3" />
        <div className="mb-4 space-y-2">
          <div className="h-3 w-full rounded-xs bg-surface-3" />
          <div className="h-3 w-4/5 rounded-xs bg-surface-3" />
        </div>
        <div className="h-3 w-24 rounded-xs bg-surface-3" />
      </div>
    </div>
  );
}
