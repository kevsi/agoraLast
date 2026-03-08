'use client';
import React from 'react';
import Link from 'next/link';

export const DefaultSidebar: React.FC = () => {
  return (
    <aside className="w-full max-w-xs hidden lg:block">
      <div className="sticky top-20 space-y-6">
        {/* Quick Links */}
        <div className="bg-gradient-to-br from-yellow-500/5 to-transparent border border-yellow-500/20 rounded-2xl p-6">
          <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
            <span className="text-2xl">⚡</span>
            Accès rapide
          </h3>
          <div className="space-y-2">
            {[
              { label: 'Explorer', href: '/pulse', emoji: '📰' },
              { label: 'Chercher', href: '/recherche', emoji: '🔍' },
              { label: 'Mon profil', href: '/profil', emoji: '👤' },
            ].map(({ label, href, emoji }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-300 hover:bg-yellow-500/10 hover:text-white transition-all"
              >
                <span className="text-lg">{emoji}</span>
                <span className="text-sm font-medium">{label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Help */}
        <div className="bg-gradient-to-br from-blue-500/5 to-transparent border border-blue-500/20 rounded-2xl p-6">
          <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
            <span className="text-2xl">❓</span>
            Aide
          </h3>
          <ul className="space-y-2 text-sm text-gray-400">
            <li>
              <Link href="/charte" className="hover:text-white transition-colors">
                Charte d'AGORA
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white transition-colors">
                Nous contacter
              </Link>
            </li>
            <li>
              <Link href="/mentions" className="hover:text-white transition-colors">
                Mentions légales
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </aside>
  );
};

export default DefaultSidebar;
