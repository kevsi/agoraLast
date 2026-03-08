"use client";

import React, { useEffect } from 'react';
import { ArticleCard } from '@/components/cards/ArticleCard';
import { ArticleCardLarge } from '@/components/cards/ArticleCardLarge';
import { articlesAPI } from '@/lib/api';
import { Article } from '@/types/article';

export default function PulsePage() {
  const [articles, setArticles] = React.useState<Article[]>([]);

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const res = await articlesAPI.getAll({ zone: 'pulse' }) as { data: Article[]; meta: unknown };
        setArticles(res.data || []);
      } catch (error) {
        console.error('Error fetching pulse articles:', error);
      }
    };
    fetchArticles();

    // Trigger stagger
    const elements = document.querySelectorAll('.stagger-item');
    elements.forEach((el, index) => {
      (el as HTMLElement).style.animationDelay = `${index * 100}ms`;
    });
  }, []);

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 opacity-5 select-none pointer-events-none">
          <h1 className="text-9xl font-black text-red-500 tracking-wider animate-pulse">PULSE</h1>
        </div>
        <div className="relative">
          <h1 className="text-6xl md:text-7xl font-black text-white mb-6 stagger-item">
            <span className="text-red-400 animate-pulse">P</span>ULSE
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl stagger-item">
            L'info en temps réel. Actualités, analyses et tendances qui font bouger le monde.
          </p>
          {/* Category Filters */}
          <div className="flex flex-wrap gap-3 mt-8 stagger-item">
            {['Monde', 'Tech', 'Économie', 'Culture'].map((category, idx) => (
              <button
                key={category}
                className="bg-red-500/20 hover:bg-red-500/30 text-red-400 hover:text-red-300 px-4 py-2 rounded-full text-sm font-bold border border-red-500/30 hover:border-red-500/50 transition-all duration-300 hover:scale-105"
                style={{ animationDelay: `${(idx + 2) * 100}ms` }}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Article */}
      {articles.length > 0 && (
        <section className="stagger-item">
          <ArticleCardLarge
            title={articles[0].title}
            slug={articles[0].slug}
            excerpt={articles[0].excerpt || ''}
            image={articles[0].coverImage}
            date={articles[0].createdAt}
            zone="pulse"
          />
        </section>
      )}

      {/* Grid Section - Asymmetric */}
      <section className="grid gap-8 lg:grid-cols-3 stagger-item">
        <div className="lg:col-span-2">
          <h2 className="text-3xl font-black text-white mb-8 relative">
            Dernières actualités
            <div className="absolute -bottom-2 left-0 w-20 h-1 bg-red-500 rounded-full"></div>
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            {articles.slice(1).map((a, idx) => (
              <div key={a.id} className="stagger-item" style={{ animationDelay: `${(idx + 3) * 100}ms` }}>
                <ArticleCard
                  title={a.title}
                  slug={a.slug}
                  excerpt={a.excerpt || ''}
                  coverImage={a.coverImage}
                  createdAt={a.createdAt}
                  zone="pulse"
                />
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-red-400 flex items-center gap-2">
            <span className="animate-pulse">🔥</span>
            Trending
          </h3>
          <div className="text-xs text-gray-500 bg-gray-900/50 rounded p-3 border border-gray-700">
            Total: {articles.length} articles • Scroll pour voir tous les articles
          </div>
        </div>
      </section>

      {/* Empty State */}
      {articles.length === 0 && (
        <div className="text-center py-32 stagger-item">
          <div className="text-8xl mb-6">⚡</div>
          <h2 className="text-4xl font-black text-white mb-4">Aucune actualité</h2>
          <p className="text-xl text-gray-400">Sois le premier à partager l'info</p>
        </div>
      )}
    </div>
  );
}
