"use client";

import React, { useEffect } from 'react';
import { ArticleCard } from '@/components/cards/ArticleCard';
import { ArticleCardLarge } from '@/components/cards/ArticleCardLarge';
import { articlesAPI } from '@/lib/api';
import { Article } from '@/types/article';
import Link from 'next/link';
import Image from 'next/image';
import { getImageUrl, blurDataUrl } from '@/lib/imageUtils';

export default function PulsePage() {
  const [articles, setArticles] = React.useState<Article[]>([]);

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        // Fetch only ACTUALITES for Pulse page
        const res = await articlesAPI.getAll({ zone: 'pulse', category: 'ACTUALITES' }) as { data: Article[]; meta: unknown };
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
        <div className="lg:col-span-3">
          <h2 className="text-3xl font-black text-white mb-8 relative">
            Dernières actualités
            <div className="absolute -bottom-2 left-0 w-20 h-1 bg-red-500 rounded-full"></div>
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            {articles.slice(1).map((a, idx) => (
              <div key={a.id} className="stagger-item" style={{ animationDelay: `${(idx + 3) * 100}ms` }}>
                <div className="h-96 bg-gray-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-red-500/30 hover:translate-y-[-8px] transition-all duration-500 group data-[zone=pulse]:hover:shadow-red-500/40">
                  <Link
                    href={`/pulse/${a.slug}`}
                    className="block"
                  >
                    <div className="h-48 w-full relative overflow-hidden bg-gray-700">
                      <img
                        src={a.coverImage ? getImageUrl(a.coverImage, 'pulse') : getImageUrl(undefined, 'pulse')}
                        alt={a.title}
                        className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-700"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      <div className="absolute top-3 left-3 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 group-hover:scale-110 transition-all duration-300 group-hover:animate-pulse">
                        <span className="text-sm group-hover:animate-bounce">⚡</span>
                        Pulse
                      </div>
                    </div>
                    <div className="p-6 relative">
                      <h3 className="text-xl font-black text-white mb-2 leading-tight group-hover:text-red-400 transition-colors duration-300">{a.title}</h3>
                      <p className="text-xs text-gray-400 mb-3 group-hover:text-gray-300 transition-colors">{new Date(a.createdAt).toLocaleDateString()}</p>
                      <p className="text-gray-300 text-sm line-clamp-3 leading-relaxed mb-4 group-hover:text-gray-200 transition-colors">{a.excerpt || ''}</p>
                    </div>
                  </Link>
                  <div className="px-6 pb-4 flex items-center justify-between gap-2">
                    <div className="text-xs text-gray-400">@{a.author?.username || 'auteur'}</div>
                    <div className="text-xs text-gray-400">{a.viewCount || 0} vues</div>
                  </div>
                </div>
              </div>
            ))}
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
