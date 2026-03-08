'use client';

export function SkeletonAnnonce() {
  return (
    <div className="group bg-[#0f0f0f] border border-[#1a1a1a] rounded-[16px] p-6 animate-pulse">
      {/* Category badge */}
      <div className="inline-block px-2 py-1 rounded text-xs font-bold mb-3 w-16 h-5 bg-[#333]" />
      
      {/* Title */}
      <div className="space-y-2 mb-3">
        <div className="h-4 bg-[#333] rounded w-full" />
        <div className="h-4 bg-[#333] rounded w-4/5" />
      </div>
      
      {/* Meta info */}
      <div className="space-y-2">
        <div className="h-3 bg-[#333] rounded w-32" />
        <div className="h-3 bg-[#333] rounded w-24" />
      </div>
      
      {/* Date */}
      <div className="mt-3 h-3 bg-[#333] rounded w-20" />
    </div>
  );
}
