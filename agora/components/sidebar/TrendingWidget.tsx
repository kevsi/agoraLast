'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { trendingAPI } from '@/lib/api';
import { Article } from '@/types/article';

interface TrendingItem {
  title: string;
  href: string;
}

const RANK_COLORS = [
  { bar: '#f97316', num: '#f97316' },
  { bar: '#fb923c', num: '#fb923c' },
  { bar: '#fdba74', num: '#fdba74' },
  { bar: '#94a3b8', num: '#94a3b8' },
  { bar: '#64748b', num: '#64748b' },
];

function SkeletonItem() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '10px 0' }}>
      <div style={{
        width: '28px', height: '28px', borderRadius: '8px',
        background: 'rgba(255,255,255,0.06)', flexShrink: 0,
        animation: 'pulse 1.5s ease-in-out infinite'
      }} />
      <div style={{ flex: 1 }}>
        <div style={{
          height: '12px', borderRadius: '6px',
          background: 'rgba(255,255,255,0.06)',
          marginBottom: '6px', width: '85%',
          animation: 'pulse 1.5s ease-in-out infinite'
        }} />
        <div style={{
          height: '4px', borderRadius: '2px',
          background: 'rgba(255,255,255,0.04)',
          width: '60%',
          animation: 'pulse 1.5s ease-in-out infinite'
        }} />
      </div>
    </div>
  );
}

export const TrendingWidget: React.FC = () => {
  const [trending, setTrending] = useState<TrendingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [hovered, setHovered] = useState<number | null>(null);

  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const articles = await trendingAPI.getArticles() as Article[];
        setTrending(
          articles.slice(0, 5).map(article => ({
            title: article.title,
            href: `/${article.zone}/${article.slug}`,
          }))
        );
      } catch {
        setTrending([]);
      } finally {
        setLoading(false);
      }
    };
    fetchTrending();
  }, []);

  return (
    <div style={{
      background: 'rgba(15,15,20,0.6)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderRadius: '16px',
      border: '0.5px solid rgba(255,255,255,0.08)',
      padding: '20px',
      marginBottom: '20px',
    }}>
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        @keyframes fillBar {
          from { width: 0%; }
          to { width: var(--target-width); }
        }
        .trending-link {
          text-decoration: none;
          display: block;
          transition: none;
        }
      `}</style>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '28px', height: '28px', borderRadius: '8px',
            background: 'rgba(249,115,22,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="2.5">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
              <polyline points="17 6 23 6 23 12" />
            </svg>
          </div>
          <span style={{ fontSize: '13px', fontWeight: 600, color: 'rgba(255,255,255,0.9)', letterSpacing: '0.02em' }}>
            Trending
          </span>
        </div>
        <span style={{
          fontSize: '11px', color: 'rgba(255,255,255,0.3)',
          fontWeight: 500, letterSpacing: '0.03em'
        }}>
          Top 5
        </span>
      </div>

      {/* Divider */}
      <div style={{ height: '0.5px', background: 'rgba(255,255,255,0.06)', marginBottom: '14px' }} />

      {/* Content */}
      {loading ? (
        <div>
          {[...Array(4)].map((_, i) => <SkeletonItem key={i} />)}
        </div>
      ) : trending.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '24px 0',
          fontSize: '13px', color: 'rgba(255,255,255,0.3)'
        }}>
          Aucun article en tendance
        </div>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {trending.map((item, idx) => {
            const color = RANK_COLORS[idx];
            const popularity = Math.round(100 - idx * 16);
            const isHovered = hovered === idx;

            return (
              <li
                key={idx}
                onMouseEnter={() => setHovered(idx)}
                onMouseLeave={() => setHovered(null)}
                style={{
                  borderRadius: '10px',
                  padding: '8px',
                  marginBottom: idx < trending.length - 1 ? '2px' : 0,
                  background: isHovered ? 'rgba(255,255,255,0.04)' : 'transparent',
                  transition: 'background 0.15s ease',
                  cursor: 'pointer',
                }}
              >
                <Link href={item.href} className="trending-link">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {/* Rank badge */}
                    <div style={{
                      width: '26px', height: '26px', borderRadius: '7px', flexShrink: 0,
                      background: isHovered ? `${color.bar}22` : 'rgba(255,255,255,0.05)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transition: 'background 0.15s ease',
                    }}>
                      <span style={{
                        fontSize: '11px', fontWeight: 700,
                        color: isHovered ? color.num : 'rgba(255,255,255,0.3)',
                        transition: 'color 0.15s ease',
                        lineHeight: 1,
                      }}>
                        {idx + 1}
                      </span>
                    </div>

                    {/* Title + bar */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{
                        margin: '0 0 6px',
                        fontSize: '13px',
                        fontWeight: isHovered ? 500 : 400,
                        color: isHovered ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.6)',
                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                        transition: 'color 0.15s ease, font-weight 0.15s ease',
                        lineHeight: 1.3,
                      }}>
                        {item.title}
                      </p>
                      {/* Progress bar */}
                      <div style={{
                        height: '3px', borderRadius: '2px',
                        background: 'rgba(255,255,255,0.06)', overflow: 'hidden',
                      }}>
                        <div style={{
                          height: '100%', borderRadius: '2px',
                          width: `${popularity}%`,
                          background: color.bar,
                          opacity: isHovered ? 1 : 0.4,
                          transition: 'opacity 0.15s ease',
                        }} />
                      </div>
                    </div>

                    {/* Arrow */}
                    <svg
                      width="14" height="14" viewBox="0 0 24 24"
                      fill="none" stroke={isHovered ? color.bar : 'rgba(255,255,255,0.15)'}
                      strokeWidth="2" style={{ flexShrink: 0, transition: 'stroke 0.15s ease' }}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default TrendingWidget;