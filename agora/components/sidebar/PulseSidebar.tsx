'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Flame, Compass } from 'lucide-react';
import { trendingAPI } from '@/lib/api';
import { Article } from '@/types/article';
import { SidebarPanel, SidebarLink } from './SidebarPanel';
import SidebarRail from './SidebarRail';

interface TrendingItem {
  title: string;
  href: string;
}

const CATEGORIES = [
  { label: 'Monde', href: '/pulse/monde', dot: 'bg-zone-savoir' },
  { label: 'Tech', href: '/pulse/tech', dot: 'bg-zone-pulse' },
  { label: 'Économie', href: '/pulse/economie', dot: 'bg-zone-forum' },
  { label: 'Culture', href: '/pulse/culture', dot: 'bg-zone-avis' },
];

export const PulseSidebar: React.FC = () => {
  const [trending, setTrending] = useState<TrendingItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const articles = await trendingAPI.getArticles() as Article[];
        const trendingItems = articles.slice(0, 5).map(article => ({
          title: article.title,
          href: `/pulse/${article.slug}`,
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
    <SidebarRail>
      <SidebarPanel title="Trending" icon={Flame}>
        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2].map(i => (
              <div key={i} className="h-10 animate-pulse rounded-sm bg-surface-2" />
            ))}
          </div>
        ) : trending.length === 0 ? (
          <p className="text-sm text-ink-subtle">Aucun article trending</p>
        ) : (
          <ol className="space-y-3">
            {trending.map((item, idx) => (
              <li key={item.href} className="flex items-start gap-3">
                <span className="text-sm font-semibold tabular-nums text-accent">#{idx + 1}</span>
                <Link
                  href={item.href}
                  className="line-clamp-2 text-sm text-ink-muted transition-colors duration-150 hover:text-ink"
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ol>
        )}
      </SidebarPanel>

      <SidebarPanel title="Catégories" icon={Compass}>
        <nav className="space-y-1">
          {CATEGORIES.map(category => (
            <SidebarLink key={category.href} {...category} />
          ))}
        </nav>
      </SidebarPanel>
    </SidebarRail>
  );
};

export default PulseSidebar;
