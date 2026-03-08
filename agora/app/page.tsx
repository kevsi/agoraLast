"use client";

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import { useLiveFeed } from '../hooks/useLiveFeed';
import { LastUpdatedBadge } from '../components/home/LastUpdatedBadge';
import { LiveBanner } from '../components/home/LiveBanner';
import { SkeletonArticleCard, SkeletonArticleCardLarge } from '@/components/skeletons/SkeletonArticleCard';
import { SkeletonDebate } from '@/components/skeletons/SkeletonDebate';
import { SkeletonAnnonce } from '@/components/skeletons/SkeletonAnnonce';
import { SkeletonStats, SkeletonTrendingItem, SkeletonZoneCard } from '@/components/skeletons/SkeletonStats';

// ============================================
// TYPES
// ============================================

interface Article {
  id: string | number;
  title: string;
  excerpt?: string;
  slug: string;
  zone: string;
  author: { username: string; avatar?: string };
  coverImage?: string;
  viewCount?: number;
  createdAt: string | Date;
}

interface Debate {
  id: number;
  title: string;
  description?: string;
  pourCount: number;
  contreCount: number;
  participantCount?: number;
}

interface Annonce {
  id: number;
  title: string;
  category: string;
  location?: string;
  price?: string;
  createdAt: string;
}

interface User {
  id: number;
  username: string;
  avatar?: string;
  score: number;
  badges?: string[];
}

interface Stats {
  users: { total: number };
  articles: { total: number; byZone?: { pulse?: number; savoir?: number; avis?: number; place?: number; forum?: number } };
  debates: { total: number };
}

const zoneColors: Record<string, string> = {
  pulse: '#ef4444',
  savoir: '#3b82f6',
  avis: '#8b5cf6',
  place: '#22c55e',
  forum: '#f59e0b',
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// ============================================
// SECTION 1: HERO
// ============================================

function HeroSection({ userCount }: { userCount: number }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Animated Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-[600px] h-[600px] rounded-full bg-red-500/15 blur-[100px] animate-blob1" style={{ top: '-10%', left: '-5%' }} />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-blue-500/10 blur-[100px] animate-blob2" style={{ bottom: '-10%', right: '-5%' }} />
        <div className="absolute top-1/2 right-1/4 w-[400px] h-[400px] rounded-full bg-yellow-400/8 blur-[100px] animate-blob3" style={{ top: '30%', right: '20%' }} />
      </div>

      {/* Dot Grid */}
      <div className="absolute inset-0 dot-grid opacity-[0.04]" />

      {/* Grain Texture */}
      <div className="absolute inset-0 opacity-[0.015] pointer-events-none noise" />

      <div className="relative z-10 text-center px-4 max-w-[900px] mx-auto">
        {/* Badge d'intro */}
        <div className={`mb-8 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-400/10 border border-yellow-400/30 transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <span className="text-yellow-400 text-sm font-medium">⚡ La place publique numérique</span>
          <span className="text-white/40">—</span>
          <span className="text-white/60 text-sm">Rejoins {userCount.toLocaleString()}+ membres</span>
        </div>

        {/* Titre principal */}
        <div className="mb-8">
          <h1 className="font-black text-white leading-[0.9] mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>
            <span className={`block text-[3.5rem] md:text-[5.5rem] clip-reveal transition-all duration-700 ${mounted ? 'opacity-100' : 'opacity-0'}`} style={{ animationDelay: '0ms' }}>
              L'info qui
            </span>
            <span className={`block text-[4.5rem] md:text-[7rem] clip-reveal bg-gradient-to-r from-red-500 via-yellow-400 to-amber-500 bg-clip-text text-transparent transition-all duration-700 ${mounted ? 'opacity-100' : 'opacity-0'}`} style={{ animationDelay: '150ms', fontFamily: 'Syne, sans-serif' }}>
              PULSE
            </span>
            <span className={`block text-[3.5rem] md:text-[5.5rem] clip-reveal transition-all duration-700 ${mounted ? 'opacity-100' : 'opacity-0'}`} style={{ animationDelay: '300ms' }}>
              vraiment.
            </span>
          </h1>
        </div>

        {/* Sous-titre */}
        <p className={`text-[#9ca3af] text-lg md:text-xl max-w-[500px] mx-auto mb-12 transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`} style={{ animationDelay: '500ms', fontFamily: 'DM Sans, sans-serif' }}>
          Lis. Réagis. Publie. Débats. AGORA c'est toi.
        </p>

        {/* Boutons CTA */}
        <div className={`flex flex-col sm:flex-row gap-4 justify-center transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`} style={{ animationDelay: '650ms' }}>
          <Link
            href="/auth/register"
            className="bg-yellow-400 text-[#030305] font-extrabold text-base px-8 py-4 rounded-[14px] transition-all duration-300 hover:translate-y-[-2px]"
          >
            Rejoindre AGORA
          </Link>
          <Link
            href="/pulse"
            className="border border-[#333] text-white font-bold text-base px-8 py-4 rounded-[14px] transition-all duration-300 hover:border-yellow-400 hover:text-yellow-400"
          >
            Explorer →
          </Link>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[#555] animate-scroll-bounce">
        <span className="text-sm mr-2">Défiler</span>
        <svg className="w-5 h-5 inline-block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </div>
    </section>
  );
}

// ============================================
// SECTION 2: TICKER BAND (Dynamic from Trending)
// ============================================

function TickerBand({ articles }: { articles: Article[] }) {
  const tickerItems = articles.length > 0 
    ? articles.map(a => ({ text: a.title, zone: a.zone }))
    : [];
  
  const items = tickerItems.length > 0 
    ? [...tickerItems, ...tickerItems]
    : [{ text: 'Actualités en direct sur AGORA', zone: 'pulse' }];

  return (
    <div className="bg-[#0f0f0f] border-y border-[#1a1a1a] h-11 flex items-center overflow-hidden">
      <div className="animate-ticker flex whitespace-nowrap">
        {items.map((item, idx) => (
          <span key={idx} className="inline-flex items-center px-6 text-sm text-[#888] font-medium">
            <span style={{ color: zoneColors[item.zone] }} className="mr-3">●</span>
            {item.text}
          </span>
        ))}
      </div>
    </div>
  );
}

// ============================================
// SECTION 3: ZONES (Dynamic counts from stats)
// ============================================

interface ZoneData {
  name: string;
  emoji: string;
  description: string;
  href: string;
  color: string;
  articles: number;
}

function ZonesSection({ stats, loading }: { stats: Stats; loading: boolean }) {
  const zones: ZoneData[] = [
    { name: 'PULSE', emoji: '📰', description: 'Actualités en direct', href: '/pulse', color: '#ef4444', articles: stats?.articles?.byZone?.pulse || 2400 },
    { name: 'SAVOIR', emoji: '📚', description: 'Tutoriels & guides', href: '/savoir', color: '#3b82f6', articles: stats?.articles?.byZone?.savoir || 1800 },
    { name: 'AVIS', emoji: '⭐', description: 'Tests & comparatifs', href: '/avis', color: '#8b5cf6', articles: stats?.articles?.byZone?.avis || 950 },
    { name: 'PLACE', emoji: '🏠', description: 'Annonces & collabs', href: '/place', color: '#22c55e', articles: stats?.articles?.byZone?.place || 720 },
    { name: 'FORUM', emoji: '🔥', description: 'Débats & discussions', href: '/forum', color: '#f59e0b', articles: stats?.articles?.byZone?.forum || 1200 },
  ];

  return (
    <section className="relative py-20 px-4 bg-[#030305]">
      {/* Filigrane */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none select-none opacity-[0.03]" style={{ fontFamily: 'Syne, sans-serif', fontSize: '10rem', fontWeight: 900 }}>
        AGORA
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <h2 className="text-4xl md:text-5xl font-extrabold text-white text-center mb-16" style={{ fontFamily: 'Syne, sans-serif' }}>
          Explore les <span className="text-yellow-400">zones</span>
        </h2>

        {/* Grille asymétrique */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {loading ? (
            [1, 2, 3, 4, 5].map(i => <SkeletonZoneCard key={i} />)
          ) : (
            zones.map((zone, idx) => (
              <Link
                key={zone.name}
                href={zone.href}
                className={`group relative rounded-[20px] p-8 transition-all duration-300 hover:-translate-y-2 overflow-hidden`}
                style={{ 
                  backgroundColor: `${zone.color}10`,
                  border: `1px solid ${zone.color}33`,
                  height: idx === 2 ? '110%' : 'auto',
                  minHeight: idx === 2 ? '280px' : '240px',
                  boxShadow: 'none',
                }}
              >
                {/* Emoji avec fond */}
                <div className={`w-12 h-12 rounded-[12px] flex items-center justify-center text-2xl mb-4 transition-transform duration-300 group-hover:scale-110`} style={{ backgroundColor: `${zone.color}26` }}>
                  {zone.emoji}
                </div>

                {/* Nom de la zone */}
                <h3 className="font-extrabold text-white text-xl mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>
                  {zone.name}
                </h3>

                {/* Description */}
                <p className="text-[#888] text-sm mb-4">{zone.description}</p>

                {/* Compteur dynamique */}
                <span className="text-[#666] text-sm">{zone.articles.toLocaleString()} articles</span>

                {/* Flèche */}
                <div className="absolute bottom-6 right-6 text-[#666] transition-all duration-300 group-hover:translate-x-1 group-hover:text-white">
                  →
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

// ============================================
// SECTION 4: ARTICLES À LA UNE
// ============================================

function FeaturedSection({ articles, loading, lastUpdated, isRefreshing }: { 
  articles: Article[], 
  loading: boolean,
  lastUpdated: Date | null,
  isRefreshing: boolean
}) {
  const featured = articles[0];
  const secondary = articles.slice(1, 3);

  return (
    <section className="py-20 px-4 bg-[#030305] relative">
      {/* Flash effect when refreshing */}
      <div className={`absolute inset-0 bg-yellow-400/5 transition-opacity duration-500 pointer-events-none ${isRefreshing ? 'opacity-100' : 'opacity-0'}`} />

      <div className="max-w-7xl mx-auto relative">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-3">
            <h2 className="text-4xl font-extrabold text-white" style={{ fontFamily: 'Syne, sans-serif' }}>
              À la une
            </h2>
            <span className="px-2 py-1 rounded text-xs font-bold bg-red-500/20 text-red-400 animate-badge-pulse">
              LIVE
            </span>
          </div>
          <div className="flex items-center gap-4">
            <LastUpdatedBadge lastUpdated={lastUpdated} isRefreshing={isRefreshing} />
            <Link href="/pulse" className="text-[#666] hover:text-yellow-400 transition-colors text-sm font-medium">
              Voir tous les articles →
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            <div className="grid md:grid-cols-5 gap-6">
              <div className="md:col-span-3">
                <SkeletonArticleCardLarge />
              </div>
              <div className="md:col-span-2 flex flex-col gap-4">
                <SkeletonArticleCard />
                <SkeletonArticleCard />
              </div>
            </div>
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📰</div>
            <h3 className="text-2xl font-bold text-white mb-2">Aucun article pour l'instant</h3>
            <p className="text-[#666]">Les articles apparaîtront ici bientôt</p>
          </div>
        ) : (
          /* Grille 60/40 */
          <div className="grid md:grid-cols-5 gap-6">
            {/* Grande card */}
            <Link href={`/pulse/${featured?.slug || 'article'}`} className="md:col-span-3 relative group h-[420px] rounded-[20px] overflow-hidden">
              {featured?.coverImage ? (
                <Image 
                  src={featured.coverImage} 
                  alt={featured.title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-103"
                  priority
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#ef4444]/30 to-[#f59e0b]/30" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-8">
                <span className="inline-block px-3 py-1 rounded-full text-xs font-bold mb-3" style={{ backgroundColor: zoneColors[featured?.zone || 'pulse'], color: '#fff' }}>
                  {featured?.zone?.toUpperCase() || 'PULSE'}
                </span>
                <h3 className="text-2xl font-extrabold text-white mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>
                  {featured?.title || 'Les dernières nouvelles qui comptent'}
                </h3>
                <p className="text-[#d1d5db] line-clamp-2 mb-3">
                  {featured?.excerpt || 'Découvrez les dernières actualités et analyses de notre rédaction.'}
                </p>
                <div className="flex items-center gap-3 text-sm text-[#666]">
                  <span>@{featured?.author?.username || 'agora'}</span>
                  <span>•</span>
                  <span>Il y a 2h</span>
                </div>
              </div>
            </Link>

            {/* Cards secondaires */}
            <div className="md:col-span-2 flex flex-col gap-4">
              {secondary.map((article) => (
                <Link key={article.id} href={`/pulse/${article.slug}`} className="flex-1 group relative bg-[#0f0f0f] border border-[#1a1a1a] rounded-[16px] overflow-hidden hover:-translate-y-1 transition-all duration-300 hover:border-[#333]">
                  <div className="absolute inset-0 bg-gradient-to-br from-[#3b82f6]/10 to-transparent" />
                  <div className="relative p-6 h-full flex flex-col justify-end">
                    <span className="inline-block px-2 py-1 rounded text-xs font-bold mb-2 w-fit" style={{ backgroundColor: zoneColors[article.zone || 'savoir'], color: '#fff' }}>
                      {article.zone?.toUpperCase() || 'SAVOIR'}
                    </span>
                    <h3 className="font-bold text-white mb-2 line-clamp-2" style={{ fontFamily: 'Syne, sans-serif' }}>
                      {article.title || 'Article標題'}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-[#666] mt-auto">
                      <span>@{article.author?.username || 'author'}</span>
                      <span>•</span>
                      <span>{article.viewCount || 0} vues</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// ============================================
// SECTION 5: TRENDING + SIDEBAR
// ============================================

function TrendingSection({ articles, loading, lastUpdated, isRefreshing }: { 
  articles: Article[],
  loading: boolean,
  lastUpdated: Date | null,
  isRefreshing: boolean
}) {
  const trending = articles.slice(0, 5);

  return (
    <section className="py-20 px-4 bg-[#030305] relative">
      {/* Flash effect when refreshing */}
      <div className={`absolute inset-0 bg-yellow-400/5 transition-opacity duration-500 pointer-events-none ${isRefreshing ? 'opacity-100' : 'opacity-0'}`} />

      <div className="max-w-7xl mx-auto relative">
        <div className="grid lg:grid-cols-5 gap-12">
          {/* Colonne gauche - Trending */}
          <div className="lg:col-span-3">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🔥</span>
                <h2 className="text-3xl font-extrabold text-white" style={{ fontFamily: 'Syne, sans-serif' }}>
                  Trending maintenant
                </h2>
              </div>
              <LastUpdatedBadge lastUpdated={lastUpdated} isRefreshing={isRefreshing} />
            </div>

            {loading ? (
              <div className="space-y-6">
                {[1,2,3,4,5].map(i => (
                  <SkeletonTrendingItem key={i} />
                ))}
              </div>
            ) : trending.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-5xl mb-4">🔥</div>
                <h3 className="text-xl font-bold text-white mb-2">Pas de tendances pour l'instant</h3>
                <p className="text-[#666]">Explore les articles pour découvrir ce qui est populaire</p>
              </div>
            ) : (
              <div className="space-y-6">
                {trending.map((article, idx) => (
                  <Link 
                    key={article.id} 
                    href={`/pulse/${article.slug}`}
                    className="group flex items-start gap-4 pb-6 border-b border-[#1a1a1a] hover:border-[#333] transition-colors"
                  >
                    <span className="text-6xl font-black text-white/10 group-hover:text-white/20 transition-colors" style={{ fontFamily: 'Syne, sans-serif' }}>
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="flex-1">
                      <span className="inline-block px-2 py-0.5 rounded text-xs font-bold mb-2" style={{ backgroundColor: zoneColors[article.zone || 'pulse'], color: '#fff' }}>
                        {article.zone?.toUpperCase() || 'PULSE'}
                      </span>
                      <h3 className="font-bold text-white text-lg mb-1 group-hover:text-yellow-400 transition-colors" style={{ fontFamily: 'Syne, sans-serif' }}>
                        {article.title || 'Trending标题'}
                      </h3>
                      <div className="flex items-center gap-2 text-sm text-[#666]">
                        <span>@{article.author?.username || 'author'}</span>
                        <span>•</span>
                        <span>{article.viewCount || 0} vues</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Colonne droite - Sidebar */}
          <div className="lg:col-span-2 space-y-8">
            {/* Widget Tags */}
            <div className="bg-[#0f0f0f] border border-[#1a1a1a] rounded-[16px] p-6">
              <h3 className="font-bold text-white mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>Tags populaires</h3>
              <div className="flex flex-wrap gap-2">
                {['Intelligence Artificielle', 'Cryptomonnaie', 'Tech', 'Politique', 'Environnement', ' startups', 'Marketing'].map((tag) => (
                  <Link 
                    key={tag} 
                    href={`/recherche?q=${tag}`}
                    className="px-3 py-1.5 rounded-full text-sm bg-[#1a1a1a] text-[#888] hover:bg-[#252525] hover:text-yellow-400 transition-colors"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            </div>

            {/* Widget Newsletter */}
            <div className="bg-[#0f0f0f] border border-[#1a1a1a] rounded-[16px] p-6">
              <h3 className="font-bold text-white mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>Reste informé</h3>
              <p className="text-[#666] text-sm mb-4">Reçois notre digest hebdomadaire.</p>
              <div className="flex gap-2">
                <input 
                  type="email" 
                  placeholder="ton@email.com"
                  className="flex-1 bg-[#1a1a1a] border border-[#333] rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-yellow-400 focus:shadow-[0_0_0_3px_rgba(250,204,21,0.1)] transition-all"
                />
                <button className="bg-yellow-400 text-[#030305] font-bold px-4 py-2 rounded-lg hover:translate-y-[-1px] transition-all">
                  →
                </button>
              </div>
            </div>

            {/* Widget Rejoindre */}
            <div className="bg-gradient-to-br from-yellow-400/10 to-amber-500/10 border border-yellow-400/20 rounded-[16px] p-6">
              <h3 className="font-bold text-white mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>Rejoins AGORA</h3>
              <p className="text-[#666] text-sm mb-4">12,000+ membres • 3,000+ articles • 850+ débats</p>
              <Link href="/auth/register" className="block text-center bg-yellow-400 text-[#030305] font-bold py-3 rounded-lg hover:translate-y-[-2px] transition-all">
                S'inscrire gratuitement
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================
// SECTION 6: DÉBATS EN COURS
// ============================================

function DebatesSection({ debates, loading }: { debates: Debate[], loading: boolean }) {
  return (
    <section className="py-20 px-4 bg-[#060608]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-4xl font-extrabold text-white mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>
              ⚔️ Les débats du moment
            </h2>
            <p className="text-[#666]">Prends position.</p>
          </div>
          <Link href="/forum" className="text-[#666] hover:text-yellow-400 transition-colors text-sm font-medium">
            Voir tous les débats →
          </Link>
        </div>

        {/* Scroll horizontal */}
        <div className="flex gap-6 overflow-x-auto pb-4 snap-x">
          {loading ? (
            [1,2,3,4].map(i => (
              <SkeletonDebate key={i} />
            ))
          ) : debates.length === 0 ? (
            <div className="w-full text-center py-12">
              <div className="text-6xl mb-4">⚔️</div>
              <h3 className="text-xl font-bold text-white mb-2">Pas de débats pour l'instant</h3>
              <p className="text-[#666]">Sois le premier à lancer un débat!</p>
            </div>
          ) : (
            debates.map((debate) => {
              const total = debate.pourCount + debate.contreCount;
              const pourPercent = total > 0 ? (debate.pourCount / total) * 100 : 50;
              const contrePercent = total > 0 ? (debate.contreCount / total) * 100 : 50;

              return (
                <div key={debate.id} className="flex-none w-[380px] bg-[#0f0f0f] border border-[#1a1a1a] rounded-[16px] p-6 hover:border-amber-500/50 hover:shadow-[0_0_30px_rgba(245,158,11,0.15)] transition-all snap-start">
                  <h3 className="font-extrabold text-white text-lg mb-4 line-clamp-2" style={{ fontFamily: 'Syne, sans-serif' }}>
                    {debate.title || 'Débat标题'}
                  </h3>

                  {/* Barre Pour/Contre */}
                  <div className="mb-4">
                    <div className="flex h-3 rounded-full overflow-hidden">
                      <div className="bg-emerald-500/40" style={{ width: `${pourPercent}%` }} />
                      <div className="bg-red-500/40" style={{ width: `${contrePercent}%` }} />
                    </div>
                    <div className="flex justify-between mt-2 text-sm">
                      <span className="text-emerald-400">Pour: {debate.pourCount}</span>
                      <span className="text-red-400">Contre: {debate.contreCount}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[#666] text-sm">{debate.participantCount || total} participants</span>
                    <Link href={`/forum/${debate.id}`} className="text-yellow-400 font-medium text-sm hover:underline">
                      Prendre position →
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}

// ============================================
// SECTION 7: ANNONCES RÉCENTES
// ============================================

const categories: Record<string, { color: string; label: string }> = {
  job: { color: '#3b82f6', label: 'Emploi' },
  sale: { color: '#22c55e', label: 'Vente' },
  collaboration: { color: '#8b5cf6', label: 'Collab' },
  rent: { color: '#f59e0b', label: 'Location' },
};

function AnnoncesSection({ annonces, loading }: { annonces: Annonce[], loading: boolean }) {
  return (
    <section className="py-20 px-4 bg-[#030305]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <h2 className="text-4xl font-extrabold text-white" style={{ fontFamily: 'Syne, sans-serif' }}>
            📢 Dernières annonces
          </h2>
          <Link href="/place" className="text-[#666] hover:text-yellow-400 transition-colors text-sm font-medium">
            Explorer la Place →
          </Link>
        </div>

        {/* Grille 3 colonnes */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            [1,2,3,4,5,6].map(i => (
              <SkeletonAnnonce key={i} />
            ))
          ) : annonces.length === 0 ? (
            <div className="col-span-full text-center py-16">
              <div className="text-6xl mb-4">📢</div>
              <h3 className="text-xl font-bold text-white mb-2">Aucune annonce pour l'instant</h3>
              <p className="text-[#666] mb-6">Publie la première annonce!</p>
              <Link href="/place" className="inline-block bg-emerald-500 text-white font-bold px-6 py-2 rounded-lg hover:translate-y-[-2px] transition-all">
                Publier une annonce
              </Link>
            </div>
          ) : (
            annonces.map((annonce) => (
              <Link 
                key={annonce.id} 
                href={`/place/${annonce.id}`}
                className="group bg-[#0f0f0f] border border-[#1a1a1a] rounded-[16px] p-6 hover:-translate-y-2 hover:border-[#22c55e]/30 hover:shadow-[0_20px_40px_rgba(34,197,94,0.15)] transition-all duration-300"
              >
                <span 
                  className="inline-block px-2 py-1 rounded text-xs font-bold mb-3"
                  style={{ backgroundColor: categories[annonce.category]?.color || '#666', color: '#fff' }}
                >
                  {categories[annonce.category]?.label || 'ANNONCE'}
                </span>
                <h3 className="font-bold text-white mb-2 line-clamp-2" style={{ fontFamily: 'Syne, sans-serif' }}>
                  {annonce.title || 'Annonce标题'}
                </h3>
                <div className="flex items-center gap-3 text-sm text-[#666]">
                  {annonce.location && (
                    <>
                      <span>📍 {annonce.location}</span>
                    </>
                  )}
                  {annonce.price && (
                    <>
                      <span className="text-emerald-400 font-bold">{annonce.price}</span>
                    </>
                  )}
                </div>
                <div className="mt-3 text-xs text-[#555]">
                  Il y a 3j
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

// ============================================
// SECTION 8: SOCIAL PROOF
// ============================================

function SocialProofSection({ stats, loading, lastUpdated, isRefreshing }: { 
  stats: Stats,
  loading: boolean,
  lastUpdated: Date | null,
  isRefreshing: boolean
}) {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.3 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const statValues = [
    { value: stats?.users?.total || 12000, suffix: '+', label: 'membres' },
    { value: stats?.articles?.total || 3000, suffix: '+', label: 'articles' },
    { value: stats?.debates?.total || 850, suffix: '+', label: 'débats' },
  ];

  return (
    <section ref={sectionRef} className="py-24 px-4 bg-[#030305] relative">
      {/* Flash effect when refreshing */}
      <div className={`absolute inset-0 bg-yellow-400/5 transition-opacity duration-500 pointer-events-none ${isRefreshing ? 'opacity-100' : 'opacity-0'}`} />

      <div className="max-w-4xl mx-auto text-center relative">
        {/* Last updated badge */}
        <div className="absolute top-0 right-0">
          <LastUpdatedBadge lastUpdated={lastUpdated} isRefreshing={isRefreshing} />
        </div>

        {/* Chiffres */}
        {loading ? (
          <SkeletonStats />
        ) : (
          <div className="grid grid-cols-3 gap-16 mb-16">
            {statValues.map((stat, idx) => (
              <div key={idx}>
                <div className={`text-5xl md:text-6xl font-black text-yellow-400 mb-2 ${isVisible ? 'animate-count-up' : 'opacity-0'}`} style={{ fontFamily: 'Syne, sans-serif', animationDelay: `${idx * 200}ms` }}>
                  {isVisible ? stat.value.toLocaleString() : '0'}{stat.suffix}
                </div>
                <div className="text-[#666] font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        )}

        <div className="mb-16" />

        {/* Avatars + CTA */}
        <div className="flex flex-col items-center gap-6">
          <div className="flex -space-x-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div 
                key={i}
                className="w-12 h-12 rounded-full border-2 border-[#030305] bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center text-white text-sm font-bold"
              >
                {String.fromCharCode(64 + i)}
              </div>
            ))}
            <div className="w-12 h-12 rounded-full border-2 border-[#030305] bg-[#1a1a1a] flex items-center justify-center text-[#666] text-xs">
              +12k
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-[#666]">Rejoins la communauté →</span>
            <Link href="/auth/register" className="bg-yellow-400 text-[#030305] font-bold px-6 py-3 rounded-[12px] hover:translate-y-[-2px] transition-all">
              S'inscrire gratuitement
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================
// SECTION 9: HALL OF FAME
// ============================================

function HallOfFameSection({ topUsers }: { topUsers: User[] }) {
  return (
    <section className="py-20 px-4 bg-gradient-to-br from-[#0a0a0a] to-[#0f0d00]">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-extrabold text-white mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>
            🏆 Hall of Fame — <span className="text-yellow-400">Ce mois</span>
          </h2>
          <p className="text-[#666]">Les contributeurs les plus actifs</p>
        </div>

        {/* Podium - 2ème à gauche, 1er au centre (plus grand), 3ème à droite */}
        <div className="flex items-end justify-center gap-8 mb-12">
          {/* 2ème */}
          <div className="flex flex-col items-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gray-400 to-gray-600 mx-auto mb-3 flex items-center justify-center text-3xl overflow-hidden">
              {topUsers[1]?.avatar ? (
                <Image src={topUsers[1].avatar} alt={topUsers[1].username} width={80} height={80} className="rounded-full object-cover" />
              ) : (
                <span className="text-3xl">👤</span>
              )}
            </div>
            <p className="font-bold text-white mb-1">@{topUsers[1]?.username || 'user2'}</p>
            <p className="text-[#666] text-sm mb-2">{topUsers[1]?.score || 2400} pts</p>
            <span className="text-4xl">🥈</span>
          </div>

          {/* 1er - plus grand */}
          <div className="flex flex-col items-center transform scale-110 -my-4">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 mx-auto mb-3 flex items-center justify-center text-4xl overflow-hidden shadow-[0_0_30px_rgba(250,204,21,0.3)]">
              {topUsers[0]?.avatar ? (
                <Image src={topUsers[0].avatar} alt={topUsers[0].username} width={96} height={96} className="rounded-full object-cover" />
              ) : (
                <span className="text-4xl">👑</span>
              )}
            </div>
            <p className="font-bold text-white mb-1">@{topUsers[0]?.username || 'user1'}</p>
            <p className="text-yellow-400 text-sm mb-2">{topUsers[0]?.score || 3200} pts</p>
            <span className="text-5xl">🥇</span>
          </div>

          {/* 3ème */}
          <div className="flex flex-col items-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-600 to-amber-800 mx-auto mb-3 flex items-center justify-center text-3xl overflow-hidden">
              {topUsers[2]?.avatar ? (
                <Image src={topUsers[2].avatar} alt={topUsers[2].username} width={80} height={80} className="rounded-full object-cover" />
              ) : (
                <span className="text-3xl">👤</span>
              )}
            </div>
            <p className="font-bold text-white mb-1">@{topUsers[2]?.username || 'user3'}</p>
            <p className="text-[#666] text-sm mb-2">{topUsers[2]?.score || 1800} pts</p>
            <span className="text-4xl">🥉</span>
          </div>
        </div>

        <div className="text-center">
          <Link href="/hall-of-fame" className="inline-block border border-[#333] text-white font-bold px-6 py-3 rounded-[12px] hover:border-yellow-400 hover:text-yellow-400 transition-all">
            Voir le classement complet
          </Link>
        </div>
      </div>
    </section>
  );
}

// ============================================
// API FUNCTIONS
// ============================================

async function fetchDiscoverArticles(): Promise<Article[]> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/feed/discover`, { 
      next: { revalidate: 30 } 
    });
    if (!res.ok) throw new Error('Failed to fetch');
    const data = await res.json();
    return data.articles || data.data || [];
  } catch {
    return [];
  }
}

async function fetchTrendingArticles(): Promise<Article[]> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/trending/articles`, { 
      next: { revalidate: 60 } 
    });
    if (!res.ok) throw new Error('Failed to fetch');
    const data = await res.json();
    return data.articles || data.data || [];
  } catch {
    return [];
  }
}

async function fetchPublicStats(): Promise<Stats> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/admin/stats`, { 
      next: { revalidate: 300 } 
    });
    if (!res.ok) throw new Error('Failed to fetch');
    return await res.json();
  } catch {
    return { users: { total: 12000 }, articles: { total: 3000, byZone: { pulse: 2400, savoir: 1800, avis: 950, place: 720, forum: 1200 } }, debates: { total: 850 } };
  }
}

async function fetchDebates(): Promise<Debate[]> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/forum/debates?limit=4`, { 
      next: { revalidate: 60 } 
    });
    if (!res.ok) throw new Error('Failed to fetch');
    const data = await res.json();
    return data.debates || data.data || [];
  } catch {
    return [];
  }
}

async function fetchAnnonces(): Promise<Annonce[]> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/annonces?limit=6`, { 
      next: { revalidate: 60 } 
    });
    if (!res.ok) throw new Error('Failed to fetch');
    const data = await res.json();
    return data.annonces || data.data || [];
  } catch {
    return [];
  }
}

async function fetchTopUsers(): Promise<User[]> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/hall-of-fame`, { 
      next: { revalidate: 300 } 
    });
    if (!res.ok) throw new Error('Failed to fetch');
    const data = await res.json();
    return (data.topUsers || data.users || data.data || []).slice(0, 3);
  } catch {
    return [];
  }
}

// ============================================
// MAIN PAGE
// ============================================

const mockArticles: Article[] = [
  { id: 1, title: 'L\'Intelligence Artificielle révolutionne le monde du travail', excerpt: 'Une étude révèle que 65% des métiers seront transformés d\'ici 2030...', slug: 'ia-revolution-travail', zone: 'pulse', author: { username: 'journaliste' }, viewCount: 1542, createdAt: '2026-03-07' },
  { id: 2, title: 'Guide complet : Créer votre première application React', slug: 'guide-react-debutant', zone: 'savoir', author: { username: 'devmaster' }, viewCount: 890, createdAt: '2026-03-06' },
  { id: 3, title: 'Test comparatif : MacBook Pro vs Dell XPS 15', slug: 'test-macbook-vs-dell', zone: 'avis', author: { username: 'techreviewer' }, viewCount: 1205, createdAt: '2026-03-05' },
];

const mockDebates: Debate[] = [
  { id: 1, title: 'L\'IA va-t-elle remplacer les développeurs ?', pourCount: 342, contreCount: 189, participantCount: 531 },
  { id: 2, title: 'Faut-il interdire les cryptomonnaies ?', pourCount: 156, contreCount: 423, participantCount: 579 },
  { id: 3, title: 'Le travail hybride est-il efficace ?', pourCount: 278, contreCount: 312, participantCount: 590 },
  { id: 4, title: 'Les réseaux sociaux sont-ils nocifs ?', pourCount: 198, contreCount: 267, participantCount: 465 },
];

const mockAnnonces: Annonce[] = [
  { id: 1, title: 'Développeur Full-Stack React - Paris', category: 'job', location: 'Paris', price: '50-70k€', createdAt: '2026-03-07' },
  { id: 2, title: 'MacBook Pro M4 - 16GB - État neuf', category: 'sale', price: '2200€', createdAt: '2026-03-06' },
  { id: 3, title: 'Recherche cofondateur tech pour startup', category: 'collaboration', location: 'Lyon', createdAt: '2026-03-05' },
  { id: 4, title: 'Appartement 50m² - Lyon 7ème', category: 'rent', location: 'Lyon', price: '900€/mois', createdAt: '2026-03-04' },
  { id: 5, title: 'Designer UI/UX - Freelance', category: 'job', location: 'Remote', price: '400-600€/j', createdAt: '2026-03-03' },
  { id: 6, title: 'iPhone 15 Pro Max - 256GB', category: 'sale', price: '1100€', createdAt: '2026-03-02' },
];

const mockTopUsers: User[] = [
  { id: 1, username: 'superdev', score: 3240, badges: ['top-author'] },
  { id: 2, username: 'analyste', score: 2450, badges: ['contributor'] },
  { id: 3, username: 'chroniqueur', score: 1890, badges: ['writer'] },
];

export default function Home() {
  // Auto-refresh pour les stats (5min) - needed for Hero & Zones sections
  const statsData = useAutoRefresh({
    fetchFn: fetchPublicStats,
    initialData: { users: { total: 12000 }, articles: { total: 3000, byZone: { pulse: 2400, savoir: 1800, avis: 950, place: 720, forum: 1200 } }, debates: { total: 850 } },
    intervalMs: 300000,
  });

  // Auto-refresh pour trending (ticker + featured - uses same data for now)
  const trendingData = useAutoRefresh({
    fetchFn: fetchTrendingArticles,
    initialData: mockArticles,
    intervalMs: 120000,
  });

  // Live Feed avec Socket.io push + polling fallback
  const featuredData = useAutoRefresh({
    fetchFn: fetchDiscoverArticles,
    initialData: mockArticles,
    intervalMs: 60000,
  });

  const { 
    articles: liveArticles, 
    newCount, 
    loadNewArticles, 
    connected 
  } = useLiveFeed({
    initialArticles: mockArticles,
    fetchFn: fetchDiscoverArticles,
    pollingInterval: 30000,
  });

  // Débats (pas de polling pour l'instant - socket.io à venir)
  const [debates, setDebates] = useState<Debate[]>(mockDebates);
  const [debatesLoading, setDebatesLoading] = useState(true);

  // Annonces (polling 60s)
  const annoncesData = useAutoRefresh({
    fetchFn: fetchAnnonces,
    initialData: mockAnnonces,
    intervalMs: 60000,
  });

  // Top users (polling 5min)
  const [topUsers, setTopUsers] = useState<User[]>(mockTopUsers);
  const [topUsersLoading, setTopUsersLoading] = useState(true);

  useEffect(() => {
    // Fetch initial debates
    fetchDebates()
      .then(data => {
        // Seules les vraies données remplacent les mocks
        if (data && data.length > 0) {
          setDebates(data);
        } else {
          // Garder les mocks si aucune donnée réelle
          setDebates(mockDebates);
        }
      })
      .catch(() => {
        // En cas d'erreur, garder les mocks
        setDebates(mockDebates);
      })
      .finally(() => setDebatesLoading(false));
  }, []);

  useEffect(() => {
    // Fetch initial top users
    fetchTopUsers()
      .then(data => {
        if (data.length > 0) setTopUsers(data);
      })
      .finally(() => setTopUsersLoading(false));
  }, []);

  return (
    <main className="min-h-screen bg-[#030305]">
      <LiveBanner count={newCount} onLoad={loadNewArticles} connected={connected} />
      <HeroSection userCount={statsData.data.users?.total || 12000} />
      <TickerBand articles={trendingData.data} />
      <ZonesSection stats={statsData.data} loading={statsData.loading} />
      <FeaturedSection 
        articles={liveArticles} 
        loading={featuredData.loading}
        lastUpdated={featuredData.lastUpdated}
        isRefreshing={featuredData.isRefreshing}
      />
      <TrendingSection 
        articles={trendingData.data}
        loading={trendingData.loading}
        lastUpdated={trendingData.lastUpdated}
        isRefreshing={trendingData.isRefreshing}
      />
      <DebatesSection debates={debates} loading={debatesLoading} />
      <AnnoncesSection annonces={annoncesData.data} loading={annoncesData.loading} />
      <SocialProofSection 
        stats={statsData.data}
        loading={statsData.loading}
        lastUpdated={statsData.lastUpdated}
        isRefreshing={statsData.isRefreshing}
      />
      <HallOfFameSection topUsers={topUsers} />
    </main>
  );
}
