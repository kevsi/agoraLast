'use client'

import { useEffect, useState } from 'react'

interface LiveBannerProps {
  count: number
  onLoad: () => void
  connected: boolean
}

export function LiveBanner({ count, onLoad, connected }: LiveBannerProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    setIsVisible(count > 0)
  }, [count])

  if (!isVisible) return null

  return (
    <>
      {/* Bannière Live Notification */}
      <div
        className="fixed top-[72px] left-1/2 -translate-x-1/2 z-[200]"
        style={{
          animation: 'slideDown 0.3s ease-out',
        }}
      >
        <button
          onClick={onLoad}
          className="rounded-full bg-zone-pulse px-6 py-2.5 text-xs font-semibold text-white shadow-md transition-colors hover:bg-zone-pulse/85"
        >
          ↑ {count === 1 ? '1 nouvel article' : `${count} nouveaux articles`} — Charger
        </button>
      </div>

      {/* Indicateur Socket.io / Polling */}
      <div
        className={`pointer-events-none fixed bottom-4 right-4 z-[200] flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium ${
          connected
            ? 'border-zone-place/30 bg-zone-place/10 text-zone-place'
            : 'border-zone-forum/30 bg-zone-forum/10 text-zone-forum'
        }`}
      >
        <span
          aria-hidden="true"
          className={`size-1.5 rounded-full ${connected ? 'bg-zone-place' : 'bg-zone-forum'}`}
        />
        {connected ? 'Live' : 'Polling'}
      </div>

      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </>
  )
}
