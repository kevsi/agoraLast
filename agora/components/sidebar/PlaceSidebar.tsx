'use client';
import React from 'react';
import Link from 'next/link';

export const PlaceSidebar: React.FC = () => {
  return (
    <aside className="w-full max-w-xs hidden lg:block">
      <div className="sticky top-20 space-y-6">
        {/* Categories */}
        <div className="bg-gradient-to-br from-emerald-500/5 to-transparent border border-emerald-500/20 rounded-2xl p-6">
          <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
            <span className="text-2xl">📢</span>
            Catégories
          </h3>
          <div className="space-y-2">
            {[
              { label: 'Emploi', href: '/place/emploi', emoji: '💼' },
              { label: 'Vente', href: '/place/vente', emoji: '🛍️' },
              { label: 'Collaboration', href: '/place/collaboration', emoji: '🤝' },
              { label: 'Immobilier', href: '/place/immobilier', emoji: '🏠' },
            ].map(({ label, href, emoji }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-300 hover:bg-emerald-500/10 hover:text-white transition-all"
              >
                <span className="text-lg">{emoji}</span>
                <span className="text-sm font-medium">{label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Seller Reputation */}
        <div className="bg-gradient-to-br from-yellow-500/5 to-transparent border border-yellow-500/20 rounded-2xl p-6">
          <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
            <span className="text-2xl">⭐</span>
            Top Vendeurs
          </h3>
          <p className="text-gray-400 text-sm mb-4">Les annonceurs les mieux notés</p>
          <Link
            href="/place?sort=reputation"
            className="inline-flex items-center gap-2 text-sm font-bold text-white bg-yellow-500/20 hover:bg-yellow-500/30 border border-yellow-500/30 px-4 py-2.5 rounded-lg transition-all"
          >
            Découvrir →
          </Link>
        </div>

        {/* Safety Tips */}
        <div className="bg-gradient-to-br from-red-500/5 to-transparent border border-red-500/20 rounded-2xl p-6">
          <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
            <span className="text-2xl">🔒</span>
            Sécurité
          </h3>
          <ul className="text-sm text-gray-400 space-y-2">
            <li>✓ Vérifiez la réputation</li>
            <li>✓ Meetup dans lieux publics</li>
            <li>✓ Signalez les abus</li>
          </ul>
        </div>
      </div>
    </aside>
  );
};

export default PlaceSidebar;
