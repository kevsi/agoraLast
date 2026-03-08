'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { trendingAPI } from '@/lib/api';
import { Article } from '@/types/article';

interface TrendingItem {
  title: string;
  href: string;
}

export const PulseSidebar: React.FC = () => {
  const [trending, setTrending] = useState<TrendingItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const articles = await trendingAPI.getArticles() as Article[];
        const trendingItems = articles.slice(0, 5).map(article => ({
          title: article.title,
          href: `/pulse/${article.slug}`
        }));
        setTrending(trendingItems);
      } catch (error) {
        console.error('Error fetching trending articles:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTrending();
  }, []);

  return (
    <aside className="w-full max-w-xs hidden lg:block">
      <div className="sticky top-20 space-y-6">
        {/* Trending */}
        <div className="bg-gradient-to-br from-red-500/5 to-transparent border border-red-500/20 rounded-2xl p-6">
          <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
            <span className="text-2xl">🔥</span>
            Trending
          </h3>
          
          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-10 bg-gray-700/30 rounded-lg" />
              ))}
            </div>
          ) : trending.length === 0 ? (
            <p className="text-gray-500 text-sm">Aucun article trending</p>
          ) : (
            <ol className="space-y-3">
              {trending.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="text-sm font-black text-red-400 min-w-fit">#{idx + 1}</span>
                  <Link href={item.href} className="text-sm text-gray-300 hover:text-white transition-colors line-clamp-2">
                    {item.title}
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </div>

        {/* Quick Navigation */}
        <div className="bg-gradient-to-br from-blue-500/5 to-transparent border border-blue-500/20 rounded-2xl p-6">
          <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
            <span className="text-2xl">⚡</span>
            Catégories
          </h3>
          <div className="space-y-2">
            {[
              { label: 'Monde', href: '/pulse/monde', emoji: '🌍' },
              { label: 'Tech', href: '/pulse/tech', emoji: '💻' },
              { label: 'Économie', href: '/pulse/economie', emoji: '📈' },
              { label: 'Culture', href: '/pulse/culture', emoji: '🎭' },
            ].map(({ label, href, emoji }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-300 hover:bg-blue-500/10 hover:text-white transition-all"
              >
                <span>{emoji}</span>
                <span className="text-sm font-medium">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
};

export default PulseSidebar;
