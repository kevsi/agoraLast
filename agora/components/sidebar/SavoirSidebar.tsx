'use client';
import React from 'react';
import Link from 'next/link';

export const SavoirSidebar: React.FC = () => {
  return (
    <aside className="w-full max-w-xs hidden lg:block">
      <div className="sticky top-20 space-y-6">
        {/* Difficulty Levels */}
        <div className="bg-gradient-to-br from-blue-500/5 to-transparent border border-blue-500/20 rounded-2xl p-6">
          <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
            <span className="text-2xl">📊</span>
            Niveaux
          </h3>
          <div className="space-y-2">
            {[
              { label: 'Débutant', href: '/savoir/debutant', emoji: '🔰', color: 'green' },
              { label: 'Intermédiaire', href: '/savoir/intermediaire', emoji: '⚙️', color: 'blue' },
              { label: 'Avancé', href: '/savoir/avance', emoji: '🚀', color: 'purple' },
            ].map(({ label, href, emoji, color }) => (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-gray-300 hover:text-white transition-all group border border-transparent hover:border-${color}-500/30 hover:bg-${color}-500/10`}
              >
                <span className="text-lg">{emoji}</span>
                <span className="text-sm font-medium flex-1">{label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Best Tutos */}
        <div className="bg-gradient-to-br from-amber-500/5 to-transparent border border-amber-500/20 rounded-2xl p-6">
          <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
            <span className="text-2xl">🏆</span>
            Mieux notés
          </h3>
          <p className="text-gray-400 text-sm mb-3">Les tutoriels les plus appréciés par la communauté</p>
          <Link
            href="/savoir/top"
            className="inline-flex items-center gap-2 text-sm font-bold text-white bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/30 px-4 py-2.5 rounded-lg transition-all"
          >
            Voir tous →
          </Link>
        </div>

        {/* Learning Path */}
        <div className="bg-gradient-to-br from-green-500/5 to-transparent border border-green-500/20 rounded-2xl p-6">
          <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
            <span className="text-2xl">🛤️</span>
            Parcours
          </h3>
          <p className="text-gray-400 text-sm">Suivez nos chemins d'apprentissage progressifs</p>
        </div>
      </div>
    </aside>
  );
};

export default SavoirSidebar;
