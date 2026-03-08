import React from 'react';
import { DebatCard } from '@/components/cards/DebatCard';
import { forumAPI } from '@/lib/api';
import { Debat } from '@/types/debat';

export default async function ForumPage() {
  let debats: Debat[] = [];
  
  try {
    const res = await forumAPI.getDebates() as { data: Debat[]; meta: unknown };
    debats = res.data || [];
  } catch (error) {
    console.error('Error fetching debates:', error);
  }

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 opacity-5 select-none pointer-events-none">
          <h1 className="text-9xl font-black text-amber-500 tracking-wider animate-pulse">FORUM</h1>
        </div>
        <div className="relative">
          <h1 className="text-6xl md:text-7xl font-black text-white mb-6 stagger-item">
            <span className="text-amber-400 animate-pulse">F</span>ORUM
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl stagger-item">
            Les grandes confrontations. Débats structurés et échanges passionnés sur tous les sujets.
          </p>
          {/* Category Filters */}
          <div className="flex flex-wrap gap-3 mt-8 stagger-item">
            {['Arènes', 'Chaos Board', 'Discussions', 'Hall of Fame'].map((category, idx) => (
              <button
                key={category}
                className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 hover:text-amber-300 px-4 py-2 rounded-full text-sm font-bold border border-amber-500/30 hover:border-amber-500/50 transition-all duration-300 hover:scale-105"
                style={{ animationDelay: `${(idx + 2) * 100}ms` }}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Debats Grid */}
      {debats.length === 0 ? (
        <div className="text-center py-32 stagger-item">
          <div className="text-8xl mb-6 animate-bounce">🔥</div>
          <h2 className="text-4xl font-black text-white mb-4">Aucun débat pour l'instant</h2>
          <p className="text-xl text-gray-400">Lance le premier débat</p>
        </div>
      ) : (
        <section className="stagger-item">
          <h2 className="text-3xl font-black text-white mb-8 relative">
            Débats actifs
            <div className="absolute -bottom-2 left-0 w-20 h-1 bg-amber-500 rounded-full"></div>
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            {debats.map((d, idx) => (
              <div key={d.id} className="stagger-item" style={{ animationDelay: `${(idx + 3) * 100}ms` }}>
                <DebatCard {...d} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
