'use client';
import React from 'react';
import Link from 'next/link';

export const AvisSidebar: React.FC = () => {
  return (
    <aside className="w-full max-w-xs hidden lg:block">
      <div className="sticky top-20 space-y-6">
        {/* Categories */}
        <div className="bg-gradient-to-br from-purple-500/5 to-transparent border border-purple-500/20 rounded-2xl p-6">
          <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
            <span className="text-2xl">📱</span>
            Catégories
          </h3>
          <div className="space-y-2">
            {[
              { label: 'Produits Tech', href: '/avis/produits', emoji: '📱' },
              { label: 'Culture', href: '/avis/culture', emoji: '🎬' },
              { label: 'Services', href: '/avis/services', emoji: '🏢' },
            ].map(({ label, href, emoji }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-300 hover:bg-purple-500/10 hover:text-white transition-all"
              >
                <span className="text-lg">{emoji}</span>
                <span className="text-sm font-medium">{label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Hot Confrontations */}
        <div className="bg-gradient-to-br from-red-500/5 to-transparent border border-red-500/20 rounded-2xl p-6">
          <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
            <span className="text-2xl">⚔️</span>
            Débats Chauds
          </h3>
          <p className="text-gray-400 text-sm mb-4">Les confrontations les plus actives</p>
          <Link
            href="/avis/confrontations"
            className="inline-flex items-center gap-2 text-sm font-bold text-white bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 px-4 py-2.5 rounded-lg transition-all"
          >
            Voir les débats →
          </Link>
        </div>

        {/* Verdict Question */}
        <div className="bg-gradient-to-br from-yellow-500/5 to-transparent border border-yellow-500/20 rounded-2xl p-6">
          <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
            <span className="text-2xl">⚖️</span>
            Verdict
          </h3>
          <p className="text-gray-400 text-sm">Votez sur le verdict du peuple sur les avis en confrontation</p>
        </div>
      </div>
    </aside>
  );
};

export default AvisSidebar;
