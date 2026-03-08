'use client';

export function SkeletonStats() {
  return (
    <div className="grid grid-cols-3 gap-16 mb-16">
      {[1, 2, 3].map((i) => (
        <div key={i} className="text-center animate-pulse">
          <div className="h-20 bg-[#333] rounded-lg mx-auto w-32 mb-2" />
          <div className="h-4 bg-[#333] rounded w-24 mx-auto" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonTrendingItem() {
  return (
    <div className="group flex items-start gap-4 pb-6 border-b border-[#1a1a1a] animate-pulse">
      <div className="text-6xl font-black text-white/10">01</div>
      <div className="flex-1">
        {/* Badge */}
        <div className="inline-block px-2 py-0.5 rounded text-xs font-bold mb-2 w-16 h-4 bg-[#333]" />
        
        {/* Title */}
        <div className="space-y-2 mb-3">
          <div className="h-4 bg-[#333] rounded w-full" />
          <div className="h-4 bg-[#333] rounded w-4/5" />
        </div>
        
        {/* Meta */}
        <div className="flex gap-2">
          <div className="h-3 bg-[#333] rounded w-24" />
          <div className="h-3 bg-[#333] rounded w-32" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonZoneCard() {
  return (
    <div
      className="group relative rounded-[20px] p-8 animate-pulse"
      style={{
        backgroundColor: '#1a1a1a',
        border: '1px solid #333',
        minHeight: '240px',
      }}
    >
      <div className="w-12 h-12 rounded-[12px] bg-[#333] mb-4" />
      <div className="h-6 bg-[#333] rounded w-20 mb-2" />
      <div className="space-y-2 mb-4">
        <div className="h-3 bg-[#333] rounded w-full" />
        <div className="h-3 bg-[#333] rounded w-4/5" />
      </div>
      <div className="h-3 bg-[#333] rounded w-24" />
    </div>
  );
}
