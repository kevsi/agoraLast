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
          className="px-6 py-2.5 bg-red-500 text-white font-bold text-xs rounded-full hover:bg-red-600 transition-all shadow-lg hover:shadow-xl"
          style={{
            boxShadow: '0 8px 32px rgba(239, 68, 68, 0.4)',
          }}
        >
          ↑ {count === 1 ? '1 nouvel article' : `${count} nouveaux articles`} — Charger
        </button>
      </div>

      {/* Indicateur Socket.io / Polling */}
      <div
        className="fixed bottom-4 right-4 z-[200] pointer-events-none"
        style={{
          padding: '6px 12px',
          borderRadius: '99px',
          fontSize: '11px',
          fontWeight: '500',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          backgroundColor: connected ? 'rgba(34, 197, 94, 0.15)' : 'rgba(245, 158, 11, 0.15)',
          color: connected ? '#22c55e' : '#f59e0b',
        }}
      >
        <span
          style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            backgroundColor: connected ? '#22c55e' : '#f59e0b',
            display: 'inline-block',
          }}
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
