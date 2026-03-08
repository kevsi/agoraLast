import React from 'react';
import { AnnonceCard } from '@/components/cards/AnnonceCard';
import { annoncesAPI } from '@/lib/api';
import { Annonce } from '@/types/annonce';

export default async function PlacePage() {
  let annonces: Annonce[] = [];
  
  try {
    const res = await annoncesAPI.getAll() as { data: Annonce[]; meta: unknown };
    annonces = res.data || [];
  } catch (error) {
    console.error('Error fetching annonces:', error);
  }

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 opacity-5 select-none pointer-events-none">
          <h1 className="text-9xl font-black text-emerald-500 tracking-wider animate-pulse">PLACE</h1>
        </div>
        <div className="relative">
          <h1 className="text-6xl md:text-7xl font-black text-white mb-6 stagger-item">
            <span className="text-emerald-400 animate-pulse">P</span>LACE
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl stagger-item">
            Le marché communautaire. Achats, ventes, services et opportunités partagés.
          </p>
          {/* Category Filters */}
          <div className="flex flex-wrap gap-3 mt-8 stagger-item">
            {['Emploi', 'Vente', 'Collaboration', 'Immobilier'].map((category, idx) => (
              <button
                key={category}
                className="bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 hover:text-emerald-300 px-4 py-2 rounded-full text-sm font-bold border border-emerald-500/30 hover:border-emerald-500/50 transition-all duration-300 hover:scale-105"
                style={{ animationDelay: `${(idx + 2) * 100}ms` }}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Annonces Grid */}
      {annonces.length === 0 ? (
        <div className="text-center py-32 stagger-item">
          <div className="text-8xl mb-6 animate-bounce">📢</div>
          <h2 className="text-4xl font-black text-white mb-4">Aucune annonce pour l'instant</h2>
          <p className="text-xl text-gray-400">Sois le premier à publier</p>
        </div>
      ) : (
        <section className="stagger-item">
          <h2 className="text-3xl font-black text-white mb-8 relative">
            Annonces disponibles
            <div className="absolute -bottom-2 left-0 w-20 h-1 bg-emerald-500 rounded-full"></div>
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            {annonces.map((a, idx) => (
              <div key={a.id} className="stagger-item" style={{ animationDelay: `${(idx + 3) * 100}ms` }}>
                <AnnonceCard {...a} id={a.id.toString()} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
