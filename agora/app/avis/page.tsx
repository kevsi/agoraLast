import React from 'react';
import { AvisCard } from '@/components/cards/AvisCard';
import { articlesAPI } from '@/lib/api';
import { Article } from '@/types/article';

export default async function AvisPage() {
  let avis: Article[] = [];
  
  try {
    const res = await articlesAPI.getAll({ zone: 'avis', category: 'AVIS' }) as { data: Article[]; meta: unknown };
    avis = res.data || [];
  } catch (error) {
    console.error('Error fetching avis articles:', error);
  }

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 opacity-5 select-none pointer-events-none">
          <h1 className="text-9xl font-black text-purple-500 tracking-wider animate-pulse">AVIS</h1>
        </div>
        <div className="relative">
          <h1 className="text-6xl md:text-7xl font-black text-white mb-6 stagger-item">
            <span className="text-purple-400 animate-pulse">A</span>VIS
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl stagger-item">
            Les vraies critiques. Avis authentiques et confrontations d'opinions sur la communauté.
          </p>
          {/* Category Filters */}
          <div className="flex flex-wrap gap-3 mt-8 stagger-item">
            {['Produits', 'Culture', 'Services', 'Confrontations'].map((category, idx) => (
              <button
                key={category}
                className="bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 hover:text-purple-300 px-4 py-2 rounded-full text-sm font-bold border border-purple-500/30 hover:border-purple-500/50 transition-all duration-300 hover:scale-105"
                style={{ animationDelay: `${(idx + 2) * 100}ms` }}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Avis Grid */}
      {avis.length === 0 ? (
        <div className="text-center py-32 stagger-item">
          <div className="text-8xl mb-6 animate-bounce">💬</div>
          <h2 className="text-4xl font-black text-white mb-4">Aucun avis pour l'instant</h2>
          <p className="text-xl text-gray-400">Partage ton opinion</p>
        </div>
      ) : (
        <section className="stagger-item">
          <h2 className="text-3xl font-black text-white mb-8 relative">
            Critiques & Avis
            <div className="absolute -bottom-2 left-0 w-20 h-1 bg-purple-500 rounded-full"></div>
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            {avis.map((a, idx) => (
              <div key={a.slug} className="stagger-item" style={{ animationDelay: `${(idx + 3) * 100}ms` }}>
                <AvisCard
                  {...a}
                  rating={a.rating ?? undefined}
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
