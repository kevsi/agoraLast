'use client';
import React from 'react';
import Link from 'next/link';

export const ForumSidebar: React.FC = () => {
  return (
    <aside className="w-full max-w-xs hidden lg:block">
      <div className="sticky top-20 space-y-6">
        {/* Forum Sections */}
        <div className="bg-gradient-to-br from-amber-500/5 to-transparent border border-amber-500/20 rounded-2xl p-6">
          <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
            <span className="text-2xl">🔥</span>
            Sections
          </h3>
          <div className="space-y-2">
            {[
              { label: 'Arènes', href: '/forum/arenes', emoji: '⚔️', desc: 'Débats Pro/Contre' },
              { label: 'Discussions', href: '/forum/discussions', emoji: '🗣️', desc: 'Échanges libres' },
              { label: 'Hall of Fame', href: '/forum/hall-of-fame', emoji: '🏅', desc: 'Meilleurs posts' },
            ].map(({ label, href, emoji, desc }) => (
              <Link
                key={href}
                href={href}
                className="p-3 rounded-lg border border-transparent hover:border-amber-500/30 hover:bg-amber-500/10 transition-all group"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">{emoji}</span>
                  <span className="text-sm font-bold text-white">{label}</span>
                </div>
                <p className="text-xs text-gray-500 ml-7">{desc}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Chaos Board */}
        <div className="bg-gradient-to-br from-violet-500/5 to-transparent border border-violet-500/20 rounded-2xl p-6">
          <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
            <span className="text-2xl">🌀</span>
            Chaos Board
          </h3>
          <p className="text-gray-400 text-sm mb-4">Votez pour le sujet que vous voulez traiter cette semaine</p>
          <Link
            href="/forum/chaos-board"
            className="inline-flex items-center gap-2 text-sm font-bold text-white bg-violet-500/20 hover:bg-violet-500/30 border border-violet-500/30 px-4 py-2.5 rounded-lg transition-all"
          >
            Proposer un sujet →
          </Link>
        </div>

        {/* Rules */}
        <div className="bg-gradient-to-br from-blue-500/5 to-transparent border border-blue-500/20 rounded-2xl p-6">
          <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
            <span className="text-2xl">📋</span>
            Règles
          </h3>
          <ul className="text-xs text-gray-400 space-y-2">
            <li>✓ Respectez les autres</li>
            <li>✓ Argumentez vos points</li>
            <li>✓ Pas de spam ou hors-sujet</li>
          </ul>
        </div>
      </div>
    </aside>
  );
};

export default ForumSidebar;
