import React from 'react';
import { TutoCard } from '@/components/cards/TutoCard';
import { articlesAPI } from '@/lib/api';
import { Article } from '@/types/article';

export default async function SavoirPage() {
  let tutorials: Article[] = [];
  
  try {
    // Fetch only TUTORIELS for Savoir page
    const res = await articlesAPI.getAll({ zone: 'savoir', category: 'TUTORIELS' }) as { data: Article[]; meta: unknown };
    tutorials = res.data || [];
  } catch (error) {
    console.error('Error fetching savoir tutorials:', error);
  }

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 opacity-5 select-none pointer-events-none">
          <h1 className="text-9xl font-black text-blue-500 tracking-wider animate-pulse">SAVOIR</h1>
        </div>
        <div className="relative">
          <h1 className="text-6xl md:text-7xl font-black text-white mb-6 stagger-item">
            <span className="text-blue-400 animate-pulse">S</span>AVOIR
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl stagger-item">
            Apprendre ensemble. Tutoriels, guides et connaissances partagées par la communauté.
          </p>
          {/* Category Filters */}
          <div className="flex flex-wrap gap-3 mt-8 stagger-item">
            {['Débutant', 'Technique', 'Guides', 'Top'].map((category, idx) => (
              <button
                key={category}
                className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 hover:text-blue-300 px-4 py-2 rounded-full text-sm font-bold border border-blue-500/30 hover:border-blue-500/50 transition-all duration-300 hover:scale-105"
                style={{ animationDelay: `${(idx + 2) * 100}ms` }}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Tutorials Grid */}
      {tutorials.length === 0 ? (
        <div className="text-center py-32 stagger-item">
          <div className="text-8xl mb-6 animate-bounce">📚</div>
          <h2 className="text-4xl font-black text-white mb-4">Aucun tutoriel pour l'instant</h2>
          <p className="text-xl text-gray-400">Sois le premier à partager ton savoir</p>
        </div>
      ) : (
        <section className="stagger-item">
          <h2 className="text-3xl font-black text-white mb-8 relative">
            Tutoriels disponibles
            <div className="absolute -bottom-2 left-0 w-20 h-1 bg-blue-500 rounded-full"></div>
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            {tutorials.map((t, idx) => (
              <div key={t.slug} className="stagger-item" style={{ animationDelay: `${(idx + 3) * 100}ms` }}>
                <TutoCard {...t} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
