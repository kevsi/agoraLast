'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { trendingAPI } from '@/lib/api';
import { Article } from '@/types/article';

interface TrendingItem {
  title: string;
  href: string;
}

export const TrendingWidget: React.FC = () => {
  const [trending, setTrending] = useState<TrendingItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const articles = await trendingAPI.getArticles() as Article[];
        const trendingItems = articles.slice(0, 5).map(article => ({
          title: article.title,
          href: `/${article.zone}/${article.slug}`
        }));
        setTrending(trendingItems);
      } catch (error) {
        console.error('Error fetching trending articles:', error);
        setTrending([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTrending();
  }, []);

  if (loading) {
    return (
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 mb-6 border border-white/10">
        <h4 className="text-lg font-black text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">🔥</span>
          Trending
        </h4>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-12 bg-gray-700/50 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 mb-6 border border-white/10">
      <h4 className="text-lg font-black text-white mb-4 flex items-center gap-2">
        <span className="text-2xl">🔥</span>
        Trending
      </h4>
      <ul className="space-y-4">
        {trending.length === 0 ? (
          <li className="text-gray-500 text-sm">Aucun trending</li>
        ) : (
          trending.map((item, idx) => {
            const popularity = 100 - idx * 15; // Decreasing popularity
            return (
              <li key={idx} className="relative group">
                <span className="absolute -left-4 top-1/2 -translate-y-1/2 text-6xl font-black text-yellow-400/10 select-none group-hover:text-yellow-400/20 transition-colors duration-300">
                  {idx + 1}
                </span>
                <div className="ml-8 relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/10 to-transparent rounded-lg scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
                  <Link href={item.href} className="relative block text-gray-300 hover:text-white text-sm font-medium transition-colors py-2 group-hover:translate-x-1 transition-transform duration-300">
                    {item.title}
                  </Link>
                  <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-yellow-400 to-yellow-300 transition-all duration-1000 ease-out group-hover:from-yellow-300 group-hover:to-yellow-200"
                      style={{ width: `${popularity}%` }}
                    />
                  </div>
                </div>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
};

export default TrendingWidget;
