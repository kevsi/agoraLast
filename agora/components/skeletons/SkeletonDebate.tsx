'use client';

export function SkeletonDebate() {
  return (
    <div className="flex-none w-[380px] bg-[#0f0f0f] border border-[#1a1a1a] rounded-[16px] p-6 animate-pulse">
      {/* Title */}
      <div className="space-y-2 mb-4">
        <div className="h-5 bg-[#333] rounded w-full" />
        <div className="h-5 bg-[#333] rounded w-4/5" />
      </div>

      {/* Bar */}
      <div className="mb-4">
        <div className="flex h-3 rounded-full overflow-hidden bg-[#333]" />
        <div className="flex justify-between mt-2">
          <div className="h-3 bg-[#333] rounded w-24" />
          <div className="h-3 bg-[#333] rounded w-24" />
        </div>
      </div>

      {/* Footer stats */}
      <div className="flex items-center justify-between">
        <div className="h-3 bg-[#333] rounded w-32" />
        <div className="h-3 bg-[#333] rounded w-24" />
      </div>
    </div>
  );
}
