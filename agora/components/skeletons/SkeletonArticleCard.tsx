'use client';

export function SkeletonArticleCard() {
  return (
    <div className="group relative bg-[#0f0f0f] border border-[#1a1a1a] rounded-[16px] overflow-hidden animate-pulse">
      <div className="absolute inset-0 bg-gradient-to-br from-[#3b82f6]/10 to-transparent" />
      <div className="relative p-6 h-full flex flex-col justify-end">
        {/* Badge skeleton */}
        <div className="inline-block px-2 py-1 rounded text-xs font-bold mb-2 w-16 h-5 bg-[#333] rounded-full" />
        
        {/* Title skeleton */}
        <div className="space-y-2 mb-4">
          <div className="h-4 bg-[#333] rounded w-full" />
          <div className="h-4 bg-[#333] rounded w-4/5" />
        </div>
        
        {/* Meta skeleton */}
        <div className="flex items-center gap-2">
          <div className="h-3 bg-[#333] rounded w-20" />
          <div className="h-3 bg-[#333] rounded w-24" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonArticleCardLarge() {
  return (
    <div className="relative group h-[420px] rounded-[20px] overflow-hidden animate-pulse bg-[#1a1a1a]">
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-8">
        {/* Badge */}
        <div className="inline-block px-3 py-1 rounded-full text-xs font-bold mb-3 w-20 h-5 bg-[#333] rounded-full" />
        
        {/* Title */}
        <div className="space-y-2 mb-4">
          <div className="h-6 bg-[#333] rounded w-full" />
          <div className="h-6 bg-[#333] rounded w-4/5" />
        </div>
        
        {/* Meta */}
        <div className="flex items-center gap-3 text-sm">
          <div className="h-4 bg-[#333] rounded w-24" />
          <div className="h-4 bg-[#333] rounded w-32" />
        </div>
      </div>
    </div>
  );
}
