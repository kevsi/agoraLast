"use client";

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Home as HomeIcon,
  Megaphone,
  MessagesSquare,
  Newspaper,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Swords,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import { useLiveFeed } from '../hooks/useLiveFeed';
import { LastUpdatedBadge } from '../components/home/LastUpdatedBadge';
import { LiveBanner } from '../components/home/LiveBanner';
import { SkeletonArticleCard, SkeletonArticleCardLarge } from '@/components/skeletons/SkeletonArticleCard';
import { SkeletonDebate } from '@/components/skeletons/SkeletonDebate';
import { SkeletonAnnonce } from '@/components/skeletons/SkeletonAnnonce';
import { SkeletonStats, SkeletonTrendingItem, SkeletonZoneCard } from '@/components/skeletons/SkeletonStats';
import { SectionHeading } from '@/components/ui/section-heading';
import { Card } from '@/components/ui/card';
import { buttonStyles } from '@/components/ui/button-styles';
import { cn } from '@/lib/utils';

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

// ============================================
// MÉTADONNÉES DES ZONES (aucune couleur en dur)
// ============================================

type ZoneKey = 'pulse' | 'savoir' | 'avis' | 'place' | 'forum';
type IconType = React.ComponentType<{ className?: string }>;

interface ZoneMeta {
  label: string;
  description: string;
  href: string;
  Icon: IconType;
  dot: string;
  text: string;
  iconBg: string;
  edge: string;
}

const ZONES: Record<ZoneKey, ZoneMeta> = {
  pulse: {
    label: 'Pulse',
    description: 'Actualités en direct',
    href: '/pulse',
    Icon: Newspaper,
    dot: 'bg-zone-pulse',
    text: 'text-zone-pulse',
    iconBg: 'bg-zone-pulse/12',
    edge: 'group-hover:border-zone-pulse/40',
  },
  savoir: {
    label: 'Savoir',
    description: 'Tutoriels & guides',
    href: '/savoir',
    Icon: BookOpen,
    dot: 'bg-zone-savoir',
    text: 'text-zone-savoir',
    iconBg: 'bg-zone-savoir/12',
    edge: 'group-hover:border-zone-savoir/40',
  },
  avis: {
    label: 'Avis',
    description: 'Tests & comparatifs',
    href: '/avis',
    Icon: Star,
    dot: 'bg-zone-avis',
    text: 'text-zone-avis',
    iconBg: 'bg-zone-avis/12',
    edge: 'group-hover:border-zone-avis/40',
  },
  place: {
    label: 'Place',
    description: 'Annonces & collabs',
    href: '/place',
    Icon: Store,
    dot: 'bg-zone-place',
    text: 'text-zone-place',
    iconBg: 'bg-zone-place/12',
    edge: 'group-hover:border-zone-place/40',
  },
  forum: {
    label: 'Forum',
    description: 'Débats & discussions',
    href: '/forum',
    Icon: MessagesSquare,
    dot: 'bg-zone-forum',
    text: 'text-zone-forum',
    iconBg: 'bg-zone-forum/12',
    edge: 'group-hover:border-zone-forum/40',
  },
};

function zoneMeta(zone?: string | null): ZoneMeta {
  return ZONES[(zone as ZoneKey) ?? 'pulse'] ?? ZONES.pulse;
}

/** Étiquette de zone : la couleur sert de pastille, jamais de texte. */
function ZoneTag({ zone, className }: { zone?: string | null; className?: string }) {
  const meta = zoneMeta(zone);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-xs border border-line bg-surface-1/85 px-2 py-1',
        'text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-ink backdrop-blur-sm',
        className,
      )}
    >
      <span aria-hidden="true" className={cn('size-1.5 rounded-full', meta.dot)} />
      {meta.label}
    </span>
  );
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// ============================================
// SECTION 1: HERO
// ============================================

function HeroSection({ userCount }: { userCount: number }) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-bg">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-52 left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-accent/10 blur-[150px]" />
        <div className="absolute -bottom-32 right-0 h-[24rem] w-[24rem] rounded-full bg-zone-savoir/10 blur-[140px]" />
        <div className="dot-grid absolute inset-0 opacity-[0.05]" />
        <div className="noise absolute inset-0 opacity-[0.02]" />
      </div>

      <div className="relative mx-auto flex min-h-[86vh] max-w-6xl flex-col justify-center px-5 py-28 sm:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-10">
        <div>
          <div className="mb-8 flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-accent" />
            <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-accent">
              La place publique numérique
            </span>
          </div>

          <h1 className="max-w-4xl text-display font-semibold leading-[0.92] tracking-[-0.02em] text-ink">
            L’info qui{' '}
            <span className="text-accent">pulse</span>
            <br className="hidden sm:block" /> vraiment.
          </h1>

          <p className="mt-8 max-w-xl text-lg leading-relaxed text-ink-muted">
            Lis. Réagis. Publie. Débats. Cinq univers éditoriaux, une seule communauté —
            et aucune algorithmie qui décide à ta place.
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href="/auth/register" className={buttonStyles('primary', 'lg')}>
              Rejoindre AGORA
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link href="/articles" className={buttonStyles('outline', 'lg')}>
              Explorer
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-ink-subtle">
            <span className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-zone-place" />
              {userCount.toLocaleString()} membres
            </span>
            <span aria-hidden="true" className="hidden h-3 w-px bg-line-strong sm:block" />
            <span>Actualités, savoir, avis, annonces et débats</span>
          </div>
        </div>

        {/* Planète 3D tournant sur son axe, fondue sur le hero (fond noir de la vidéo). */}
        <video
          aria-hidden="true"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/planet-3d-poster.png"
          src="/planet-3d.mp4"
          className="hidden size-56 mix-blend-screen motion-reduce:hidden lg:block xl:size-72"
        />
      </div>
    </section>
  );
}

// ============================================
// SECTION 2: TICKER BAND (Dynamic from Trending)
// ============================================

function TickerBand({ articles, announcements, debates }: { articles: Article[]; announcements?: Annonce[]; debates?: Debate[] }) {
  const [shuffledItems, setShuffledItems] = useState<{ text: string; zone: string }[]>([]);
  const [key, setKey] = useState(0);

  // Créer les items à partir des articles et annonces
  useEffect(() => {
    const allItems: { text: string; zone: string }[] = [];

    // Ajouter les articles
    if (articles && articles.length > 0) {
      articles.forEach(a => {
        allItems.push({ text: a.title, zone: a.zone });
      });
    }

    // Ajouter les annonces
    if (announcements && announcements.length > 0) {
      announcements.forEach(a => {
        allItems.push({ text: a.title, zone: 'place' });
      });
    }

    // Ajouter les débats
    if (debates && debates.length > 0) {
      debates.forEach(d => {
        allItems.push({ text: d.title, zone: 'forum' });
      });
    }

    // Si pas de données, utiliser des messages par défaut
    if (allItems.length === 0) {
      allItems.push(
        { text: 'Actualités en direct sur AGORA', zone: 'pulse' },
        { text: 'Rejoins la communauté', zone: 'forum' },
        { text: 'Débats actifs', zone: 'forum' },
        { text: 'Les derniers articles', zone: 'savoir' },
      );
    }

    // Mélanger aléatoirement
    const shuffled = [...allItems].sort(() => Math.random() - 0.5);
    // Mélange volontairement joué après le montage : le rendu serveur utilise la liste par
    // défaut, ce qui évite un décalage d'hydratation dû à `Math.random()`.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShuffledItems(shuffled);
  }, [articles, announcements, debates, key]);

  // Shuffle toutes les 30 secondes
  useEffect(() => {
    const interval = setInterval(() => {
      setKey(k => k + 1);
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const items = shuffledItems.length > 0
    ? [...shuffledItems, ...shuffledItems]
    : [{ text: 'Actualités en direct sur AGORA', zone: 'pulse' }];

  return (
    <div className="flex h-11 items-center overflow-hidden border-b border-line bg-surface-1">
      <div className="animate-ticker flex whitespace-nowrap" key={key}>
        {items.map((item, idx) => (
          <span key={idx} className="inline-flex items-center gap-2.5 px-6 text-sm text-ink-muted">
            <span aria-hidden="true" className={cn('size-1.5 rounded-full', zoneMeta(item.zone).dot)} />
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

function ZonesSection({ stats, loading }: { stats: Stats; loading: boolean }) {
  const zoneList = (Object.keys(ZONES) as ZoneKey[]).map((key) => ({
    key,
    ...ZONES[key],
    articles: stats?.articles?.byZone?.[key] || 0,
  }));

  return (
    <section className="border-b border-line bg-bg py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Cinq univers"
          title="Explore les zones"
          description="Chaque zone a sa ligne éditoriale, son rythme et ses auteurs."
          action={
            <Link href="/pulse" className={buttonStyles('ghost', 'sm')}>
              Tout parcourir
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          }
        />

        <div className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {loading ? (
            [1, 2, 3, 4, 5].map(i => <SkeletonZoneCard key={i} />)
          ) : (
            zoneList.map((zone) => (
              <Link
                key={zone.key}
                href={zone.href}
                className={cn(
                  'group relative flex h-56 flex-col justify-between rounded-md border border-line bg-surface-1 p-6',
                  'transition-colors duration-200 ease-out hover:bg-surface-2',
                  zone.edge,
                )}
              >
                <div className="flex items-start justify-between">
                  <span className={cn('flex size-11 items-center justify-center rounded-sm', zone.iconBg)}>
                    <zone.Icon className={cn('size-5', zone.text)} />
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-4 text-ink-subtle transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                  />
                </div>

                <div>
                  <h3 className="text-h4 font-semibold text-ink">{zone.label}</h3>
                  <p className="mt-1 text-sm text-ink-muted">{zone.description}</p>
                  <p className="mt-4 text-xs uppercase tracking-[0.12em] text-ink-subtle">
                    {zone.articles.toLocaleString()} article{zone.articles > 1 ? 's' : ''}
                  </p>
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
    <section className="border-b border-line bg-surface-1 py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Sélection de la rédaction"
          title="À la une"
          action={
            <div className="flex items-center gap-4">
              <LastUpdatedBadge lastUpdated={lastUpdated} isRefreshing={isRefreshing} />
              <Link href="/pulse" className={buttonStyles('ghost', 'sm')}>
                Tous les articles
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          }
        />

        {loading ? (
          <div className="mt-12 space-y-4">
            <div className="grid gap-4 md:grid-cols-5">
              <div className="md:col-span-3">
                <SkeletonArticleCardLarge />
              </div>
              <div className="flex flex-col gap-4 md:col-span-2">
                <SkeletonArticleCard />
                <SkeletonArticleCard />
              </div>
            </div>
          </div>
        ) : articles.length === 0 ? (
          <div className="mt-12 rounded-md border border-dashed border-line py-20 text-center">
            <Newspaper aria-hidden="true" className="mx-auto size-8 text-ink-subtle" />
            <h3 className="mt-4 text-h4 font-semibold text-ink">Aucun article pour l’instant</h3>
            <p className="mt-1 text-sm text-ink-muted">Les articles apparaîtront ici dès publication.</p>
          </div>
        ) : (
          /* Grille 60/40 */
          <div className="mt-12 grid gap-4 md:grid-cols-5">
            {/* Grande card */}
            <Link
              href={featured?.slug ? `/pulse/${featured.slug}` : '/pulse'}
              className="group relative h-[26rem] overflow-hidden rounded-md border border-line md:col-span-3"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-surface-2 via-surface-3 to-bg" />
              {featured?.coverImage && (
                <Image
                  src={featured.coverImage}
                  alt={featured.title}
                  fill
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  priority
                  onError={(e) => {
                    // L'hôte amont peut refuser le hotlink : on retombe sur le dégradé
                    // plutôt que d'afficher une image cassée et son texte alternatif.
                    e.currentTarget.style.display = 'none';
                  }}
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/50 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-8">
                <ZoneTag zone={featured?.zone} className="mb-4" />
                <h3 className="max-w-lg text-h2 font-semibold leading-[1.12] text-ink">
                  {featured?.title || 'Les dernières nouvelles qui comptent'}
                </h3>
                <p className="mt-3 line-clamp-2 max-w-lg text-sm leading-relaxed text-ink-muted">
                  {featured?.excerpt || 'Découvrez les dernières actualités et analyses de notre rédaction.'}
                </p>
                <div className="mt-5 flex items-center gap-2.5 text-xs uppercase tracking-[0.1em] text-ink-subtle">
                  <span>@{featured?.author?.username || 'agora'}</span>
                  <span aria-hidden="true" className="size-0.5 rounded-full bg-ink-subtle" />
                  <span>{featured?.viewCount ?? 0} vues</span>
                </div>
              </div>
            </Link>

            {/* Cards secondaires */}
            <div className="flex flex-col gap-4 md:col-span-2">
              {secondary.map((article) => (
                <Link
                  key={article.id}
                  href={`/pulse/${article.slug}`}
                  className="group relative flex flex-1 flex-col justify-end overflow-hidden rounded-md border border-line bg-surface-2 p-6 transition-colors duration-200 hover:border-line-strong hover:bg-surface-3"
                >
                  <ZoneTag zone={article.zone} className="absolute right-5 top-5" />
                  <h3 className="line-clamp-2 pr-16 text-h4 font-semibold leading-snug text-ink">
                    {article.title}
                  </h3>
                  <div className="mt-3 flex items-center gap-2.5 text-xs uppercase tracking-[0.1em] text-ink-subtle">
                    <span>@{article.author?.username || 'author'}</span>
                    <span aria-hidden="true" className="size-0.5 rounded-full bg-ink-subtle" />
                    <span>{article.viewCount || 0} vues</span>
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
    <section className="border-b border-line bg-bg py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-5">
          {/* Colonne gauche - Trending */}
          <div className="lg:col-span-3">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="mb-3 flex items-center gap-2.5">
                  <TrendingUp aria-hidden="true" className="size-4 text-accent" />
                  <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-accent">
                    En ce moment
                  </span>
                </div>
                <h2 className="text-h2 font-semibold leading-[1.1] text-ink">Trending</h2>
              </div>
              <LastUpdatedBadge lastUpdated={lastUpdated} isRefreshing={isRefreshing} />
            </div>

            {loading ? (
              <div className="mt-10 space-y-6">
                {[1, 2, 3, 4, 5].map(i => (
                  <SkeletonTrendingItem key={i} />
                ))}
              </div>
            ) : trending.length === 0 ? (
              <div className="mt-10 rounded-md border border-dashed border-line py-16 text-center">
                <TrendingUp aria-hidden="true" className="mx-auto size-7 text-ink-subtle" />
                <h3 className="mt-4 text-h4 font-semibold text-ink">Pas de tendances pour l’instant</h3>
                <p className="mt-1 text-sm text-ink-muted">Explore les articles pour découvrir ce qui est populaire.</p>
              </div>
            ) : (
              <div className="mt-10">
                {trending.map((article, idx) => (
                  <Link
                    key={article.id}
                    href={`/pulse/${article.slug}`}
                    className="group flex items-start gap-5 border-t border-line py-6 first:border-t-0 first:pt-0 last:pb-0"
                  >
                    <span
                      aria-hidden="true"
                      className="w-10 shrink-0 text-3xl font-semibold tabular-nums text-ink/15 transition-colors group-hover:text-accent/60"
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex items-center gap-2.5">
                        <span aria-hidden="true" className={cn('size-1.5 rounded-full', zoneMeta(article.zone).dot)} />
                        <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                          {zoneMeta(article.zone).label}
                        </span>
                      </div>
                      <h3 className="line-clamp-2 text-h4 font-semibold leading-snug text-ink transition-colors group-hover:text-accent">
                        {article.title}
                      </h3>
                      <div className="mt-2 flex items-center gap-2.5 text-xs text-ink-subtle">
                        <span>@{article.author?.username || 'author'}</span>
                        <span aria-hidden="true" className="size-0.5 rounded-full bg-ink-subtle" />
                        <span>{article.viewCount || 0} vues</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Colonne droite - Sidebar */}
          <div className="space-y-4 lg:col-span-2">
            {/* Widget Tags */}
            <Card className="p-6">
              <h3 className="text-h4 font-semibold text-ink">Tags populaires</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {['Intelligence Artificielle', 'Cryptomonnaie', 'Tech', 'Politique', 'Environnement', 'Startups', 'Marketing'].map((tag) => (
                  <Link
                    key={tag}
                    href={`/recherche?q=${encodeURIComponent(tag)}`}
                    className="rounded-xs border border-line bg-surface-2 px-2.5 py-1 text-xs text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            </Card>

            {/* Widget Newsletter */}
            <Card className="p-6">
              <h3 className="text-h4 font-semibold text-ink">Reste informé</h3>
              <p className="mt-1.5 text-sm text-ink-muted">Reçois notre digest hebdomadaire.</p>
              <div className="mt-4 flex gap-2">
                <label htmlFor="digest-email" className="sr-only">Adresse e-mail</label>
                <input
                  id="digest-email"
                  type="email"
                  placeholder="ton@email.com"
                  autoComplete="email"
                  className="h-11 flex-1 rounded-sm border border-line bg-surface-2 px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="S’abonner au digest"
                  className={buttonStyles('primary', 'md', 'w-11 px-0')}
                >
                  <ArrowRight aria-hidden="true" className="size-4" />
                </button>
              </div>
            </Card>

            {/* Widget Rejoindre */}
            <Card className="border-accent/25 bg-accent/5 p-6">
              <h3 className="text-h4 font-semibold text-ink">Rejoins AGORA</h3>
              <p className="mt-1.5 text-sm text-ink-muted">
                Publie, débat et échange avec la communauté — l’inscription est gratuite.
              </p>
              <Link href="/auth/register" className={buttonStyles('primary', 'md', 'mt-5 w-full')}>
                S’inscrire gratuitement
              </Link>
            </Card>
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
  const rowRef = useRef<HTMLDivElement>(null);
  const cardStep = 368; // largeur de carte (22rem) + gouttière (1rem)

  // Défilement d'un écran à l'autre : le dépassement de la 4ᵉ carte cesse d'être
  // une coupe accidentelle, et l'animation suit prefers-reduced-motion.
  const scrollByCard = (direction: 1 | -1) => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    rowRef.current?.scrollBy({
      left: direction * cardStep,
      behavior: reduce ? 'auto' : 'smooth',
    });
  };

  return (
    <section className="border-b border-line bg-surface-1 py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Prends position"
          title="Les débats du moment"
          description="Pour ou contre — chaque voix est comptée, aucune n’est noyée."
          action={
            <div className="flex items-center gap-2">
              {!loading && debates.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => scrollByCard(-1)}
                    aria-label="Débats précédents"
                    className={buttonStyles('ghost', 'sm', 'w-9 px-0')}
                  >
                    <ChevronLeft aria-hidden="true" className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollByCard(1)}
                    aria-label="Débats suivants"
                    className={buttonStyles('ghost', 'sm', 'w-9 px-0')}
                  >
                    <ChevronRight aria-hidden="true" className="size-4" />
                  </button>
                </>
              )}
              <Link href="/forum" className={buttonStyles('ghost', 'sm')}>
                Tous les débats
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          }
        />

        {/* Carrousel : la carte suivante dépasse volontairement, la barre de défilement
            fine (tokenisée) rend l'affordance explicite plutôt qu'accidentelle. */}
        <div
          ref={rowRef}
          className="mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 [scrollbar-color:var(--line-strong)_transparent] [scrollbar-width:thin]"
        >
          {loading ? (
            [1, 2, 3, 4].map(i => (
              <div key={i} className="w-[22rem] shrink-0">
                <SkeletonDebate />
              </div>
            ))
          ) : debates.length === 0 ? (
            <div className="w-full rounded-md border border-dashed border-line py-16 text-center">
              <Swords aria-hidden="true" className="mx-auto size-7 text-ink-subtle" />
              <h3 className="mt-4 text-h4 font-semibold text-ink">Pas de débats pour l’instant</h3>
              <p className="mt-1 text-sm text-ink-muted">Sois le premier à lancer un débat.</p>
            </div>
          ) : (
            debates.map((debate) => {
              const total = debate.pourCount + debate.contreCount;
              const pourPercent = total > 0 ? (debate.pourCount / total) * 100 : 50;
              const contrePercent = total > 0 ? (debate.contreCount / total) * 100 : 50;

              return (
                <Card
                  key={debate.id}
                  className="w-[22rem] shrink-0 snap-start bg-surface-2 p-6 transition-colors duration-200 hover:border-line-strong"
                >
                  <h3 className="line-clamp-2 min-h-[2lh] text-h4 font-semibold leading-snug text-ink">
                    {debate.title}
                  </h3>

                  {/* Barre Pour/Contre */}
                  <div className="mt-5">
                    <div className="flex h-1.5 overflow-hidden rounded-full bg-surface-3">
                      <div className="bg-zone-place" style={{ width: `${pourPercent}%` }} />
                      <div className="bg-zone-pulse" style={{ width: `${contrePercent}%` }} />
                    </div>
                    <div className="mt-3 flex justify-between text-xs uppercase tracking-[0.1em]">
                      <span className="text-ink-muted">Pour · {debate.pourCount}</span>
                      <span className="text-ink-muted">Contre · {debate.contreCount}</span>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                    <span className="text-xs text-ink-subtle">
                      {debate.participantCount || total} participants
                    </span>
                    <Link
                      href={`/forum/${debate.id}`}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                    >
                      Participer
                      <ArrowRight aria-hidden="true" className="size-3.5" />
                    </Link>
                  </div>
                </Card>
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

const CATEGORIES: Record<string, { label: string; Icon: IconType; dot: string }> = {
  job: { label: 'Emploi', Icon: Briefcase, dot: 'bg-zone-savoir' },
  sale: { label: 'Vente', Icon: ShoppingBag, dot: 'bg-zone-place' },
  collaboration: { label: 'Collab', Icon: Sparkles, dot: 'bg-zone-avis' },
  rent: { label: 'Location', Icon: HomeIcon, dot: 'bg-zone-forum' },
};

function AnnoncesSection({ annonces, loading }: { annonces: Annonce[], loading: boolean }) {
  return (
    <section className="border-b border-line bg-bg py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Place"
          title="Dernières annonces"
          description="Emploi, vente, location, collaboration — entre membres."
          action={
            <Link href="/place" className={buttonStyles('ghost', 'sm')}>
              Explorer la Place
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          }
        />

        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            [1, 2, 3, 4, 5, 6].map(i => (
              <SkeletonAnnonce key={i} />
            ))
          ) : annonces.length === 0 ? (
            <div className="col-span-full rounded-md border border-dashed border-line py-16 text-center">
              <Megaphone aria-hidden="true" className="mx-auto size-7 text-ink-subtle" />
              <h3 className="mt-4 text-h4 font-semibold text-ink">Aucune annonce pour l’instant</h3>
              <p className="mt-1 text-sm text-ink-muted">Publie la première annonce.</p>
              <Link href="/place" className={buttonStyles('secondary', 'md', 'mt-6')}>
                Publier une annonce
              </Link>
            </div>
          ) : (
            annonces.map((annonce) => {
              const category = CATEGORIES[annonce.category] ?? {
                label: 'Annonce',
                Icon: Megaphone,
                dot: 'bg-ink-subtle',
              };
              return (
                <Link
                  key={annonce.id}
                  href={`/place/${annonce.id}`}
                  className="group flex flex-col rounded-md border border-line bg-surface-1 p-6 transition-colors duration-200 hover:border-line-strong hover:bg-surface-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                      <span aria-hidden="true" className={cn('size-1.5 rounded-full', category.dot)} />
                      {category.label}
                    </span>
                    <category.Icon aria-hidden="true" className="size-4 text-ink-subtle" />
                  </div>

                  <h3 className="mt-4 line-clamp-2 text-h4 font-semibold leading-snug text-ink transition-colors group-hover:text-accent">
                    {annonce.title}
                  </h3>

                  <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-5 text-sm text-ink-muted">
                    {annonce.location && <span>{annonce.location}</span>}
                    {annonce.price && <span className="font-medium text-ink">{annonce.price}</span>}
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}

// ============================================
// SECTION 8: SOCIAL PROOF
// ============================================

function SocialProofSection({ stats, topUsers, loading, lastUpdated, isRefreshing }: {
  stats: Stats,
  topUsers: User[],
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

  const memberCount = stats?.users?.total || 0;

  // Chiffres réels, sans « + » décoratif : un compte exact n'a pas à se faire passer pour une estimation.
  const statValues = [
    { value: memberCount, singular: 'membre', plural: 'membres' },
    { value: stats?.articles?.total || 0, singular: 'article', plural: 'articles' },
    { value: stats?.debates?.total || 0, singular: 'débat', plural: 'débats' },
  ];

  // Les visages affichés sont de vrais contributeurs (top users) — jamais des initiales inventées.
  const faces = topUsers.slice(0, 5);
  const remainingMembers = Math.max(0, memberCount - faces.length);

  return (
    <section ref={sectionRef} className="border-b border-line bg-surface-1 py-24">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <div className="mb-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="h-px w-6 bg-accent" />
            <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-accent">
              La communauté
            </span>
          </div>
          <LastUpdatedBadge lastUpdated={lastUpdated} isRefreshing={isRefreshing} />
        </div>

        {loading ? (
          <SkeletonStats />
        ) : (
          <div className="grid grid-cols-3 gap-6 sm:gap-12">
            {statValues.map((stat, idx) => (
              <div key={idx}>
                <div
                  className={cn(
                    'text-h1 font-semibold tabular-nums leading-none text-ink',
                    isVisible ? 'animate-count-up' : 'opacity-0',
                  )}
                  style={{ animationDelay: `${idx * 120}ms` }}
                >
                  {stat.value.toLocaleString()}
                </div>
                <div className="mt-3 text-xs uppercase tracking-[0.14em] text-ink-subtle">
                  {stat.value > 1 ? stat.plural : stat.singular}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-14 flex flex-col items-start gap-6 border-t border-line pt-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {faces.length > 0 && (
              <div aria-hidden="true" className="flex -space-x-3">
                {faces.map((user) => (
                  <div
                    key={user.id}
                    title={user.username}
                    className="flex size-10 items-center justify-center rounded-full border-2 border-surface-1 bg-surface-3 text-xs font-semibold uppercase text-ink-muted"
                  >
                    {(user.username || '?').slice(0, 1)}
                  </div>
                ))}
                {remainingMembers > 0 && (
                  <div className="flex size-10 items-center justify-center rounded-full border-2 border-surface-1 bg-surface-2 text-[0.625rem] text-ink-subtle">
                    +{remainingMembers.toLocaleString()}
                  </div>
                )}
              </div>
            )}
            <span className="text-sm text-ink-muted">
              Ouvert à toutes et à tous : publie, débat, échange.
            </span>
          </div>

          <Link href="/auth/register" className={buttonStyles('primary', 'lg')}>
            S’inscrire gratuitement
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

// ============================================
// SECTION 9: HALL OF FAME
// ============================================

function HallOfFameSection({ topUsers, loading }: { topUsers: User[]; loading?: boolean }) {
  const podium = [
    { user: topUsers[1], rank: 2, size: 'size-20', label: 'text-ink' },
    { user: topUsers[0], rank: 1, size: 'size-24', label: 'text-accent' },
    { user: topUsers[2], rank: 3, size: 'size-20', label: 'text-ink' },
  ];

  return (
    <section className="bg-bg py-24">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <div className="text-center">
          <div className="mb-3 flex items-center justify-center gap-2.5">
            <span aria-hidden="true" className="h-px w-6 bg-accent" />
            <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-accent">
              Ce mois
            </span>
            <span aria-hidden="true" className="h-px w-6 bg-accent" />
          </div>
          <h2 className="text-h2 font-semibold leading-[1.1] text-ink">Hall of Fame</h2>
          <p className="mt-2 text-sm text-ink-muted">Les contributeurs les plus actifs.</p>
        </div>

        {!loading && topUsers.length === 0 ? (
          <p className="mt-14 text-center text-sm text-ink-muted">
            Le classement s’affiche dès les premières contributions.
          </p>
        ) : (
        <div className="mt-14 flex items-end justify-center gap-6 sm:gap-12">
          {podium.map(({ user, rank, size, label }) => (
            <div
              key={rank}
              className={cn('flex w-28 flex-col items-center', rank === 1 && 'order-first sm:order-none')}
            >
              {loading ? (
                <div className={cn('mb-4 animate-pulse rounded-full bg-surface-2', size)} />
              ) : (
                <div
                  className={cn(
                    'mb-4 flex items-center justify-center overflow-hidden rounded-full border bg-surface-2',
                    size,
                    rank === 1 ? 'border-accent/40' : 'border-line',
                  )}
                >
                  {user?.avatar ? (
                    <Image
                      src={user.avatar}
                      alt={user?.username || 'membre'}
                      width={rank === 1 ? 96 : 80}
                      height={rank === 1 ? 96 : 80}
                      className="size-full object-cover"
                    />
                  ) : (
                    <span className={cn('text-h3 font-semibold tabular-nums', rank === 1 ? 'text-accent' : 'text-ink-muted')}>
                      {rank}
                    </span>
                  )}
                </div>
              )}

              <div className="flex items-center gap-1.5">
                {rank === 1 && <Trophy aria-hidden="true" className="size-3.5 text-accent" />}
                <span className={cn('text-sm font-medium', label)}>
                  @{user?.username || `user${rank}`}
                </span>
              </div>
              <span className="mt-1 text-xs tabular-nums text-ink-subtle">
                {user?.score ?? 0} pts
              </span>
            </div>
          ))}
        </div>
        )}

        <div className="mt-14 text-center">
          <Link href="/hall-of-fame" className={buttonStyles('outline', 'md')}>
            Voir le classement complet
            <ArrowRight aria-hidden="true" className="size-4" />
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
    const res = await fetch(`${API_BASE}/feed/discover`, {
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
    const res = await fetch(`${API_BASE}/trending/articles`, {
      next: { revalidate: 60 }
    });
    if (!res.ok) throw new Error('Failed to fetch');
    const data = await res.json();
    // /trending/articles renvoie un tableau brut (pas d'enveloppe { data })
    return Array.isArray(data) ? data : data.articles || data.data || [];
  } catch {
    return [];
  }
}

async function fetchPublicStats(): Promise<Stats> {
  try {
    // Fetch actual counts from the API using the same endpoint as explorer
    // Get total articles count from articles endpoint with limit=1 to get meta.total
    const articlesRes = await fetch(`${API_BASE}/articles?limit=1`, {
      next: { revalidate: 60 } // Reduced cache time to 1 minute for more accuracy
    });
    let totalArticles = 0;
    const articlesByZone: Record<string, number> = {};

    if (articlesRes.ok) {
      const articlesData = await articlesRes.json();
      totalArticles = articlesData.meta?.total || articlesData.total || 0;
    }

    // Get counts per zone by fetching with zone filter
    const zones = ['pulse', 'savoir', 'avis', 'place', 'forum'];
    for (const zone of zones) {
      try {
        const zoneRes = await fetch(`${API_BASE}/articles?zone=${zone}&limit=1`, {
          next: { revalidate: 60 } // Reduced cache time
        });
        if (zoneRes.ok) {
          const zoneData = await zoneRes.json();
          articlesByZone[zone] = zoneData.meta?.total || zoneData.total || 0;
        }
      } catch {
        articlesByZone[zone] = 0;
      }
    }

    // Get users count
    const usersRes = await fetch(`${API_BASE}/users?limit=1`, {
      next: { revalidate: 60 } // Reduced cache time
    });
    let totalUsers = 0;
    if (usersRes.ok) {
      const usersData = await usersRes.json();
      totalUsers = usersData.meta?.total || usersData.total || 0;
    }

    // Get debates count
    const debatesRes = await fetch(`${API_BASE}/forum/debates?limit=1`, {
      next: { revalidate: 60 } // Reduced cache time
    });
    let totalDebates = 0;
    if (debatesRes.ok) {
      const debatesData = await debatesRes.json();
      totalDebates = debatesData.meta?.total || debatesData.debates?.length || debatesData.data?.length || 0;
    }

    return {
      users: { total: totalUsers },
      articles: {
        total: totalArticles,
        byZone: {
          pulse: articlesByZone.pulse || 0,
          savoir: articlesByZone.savoir || 0,
          avis: articlesByZone.avis || 0,
          place: articlesByZone.place || 0,
          forum: articlesByZone.forum || 0,
        }
      },
      debates: { total: totalDebates },
    };
  } catch {
    return { users: { total: 0 }, articles: { total: 0, byZone: { pulse: 0, savoir: 0, avis: 0, place: 0, forum: 0 } }, debates: { total: 0 } };
  }
}

async function fetchDebates(): Promise<Debate[]> {
  try {
    const res = await fetch(`${API_BASE}/forum/debates?limit=4`, {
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
    const res = await fetch(`${API_BASE}/annonces?limit=6`, {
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
    const res = await fetch(`${API_BASE}/hall-of-fame`, {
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

export default function Home() {
  // Auto-refresh pour les stats (5min) - needed for Hero & Zones sections
  const statsData = useAutoRefresh({
    fetchFn: fetchPublicStats,
    initialData: { users: { total: 0 }, articles: { total: 0, byZone: { pulse: 0, savoir: 0, avis: 0, place: 0, forum: 0 } }, debates: { total: 0 } },
    intervalMs: 120000, // Reduced to 2 minutes for more accuracy
  });

  // Auto-refresh pour trending (ticker + featured - uses same data for now)
  const trendingData = useAutoRefresh({
    fetchFn: fetchTrendingArticles,
    initialData: [],
    intervalMs: 120000,
  });

  // Live Feed avec Socket.io push + polling fallback
  const featuredData = useAutoRefresh({
    fetchFn: fetchDiscoverArticles,
    initialData: [],
    intervalMs: 60000,
  });

  const {
    articles: liveArticles,
    newCount,
    loadNewArticles,
    connected
  } = useLiveFeed({
    initialArticles: [],
    fetchFn: async () => {
      try {
        const data = await fetchDiscoverArticles();
        // Retourner les données de l'API (vide ou non)
        return data;
      } catch {
        return [];
      }
    },
    pollingInterval: 30000,
  });

  // Débats (polling 60s)
  const debatesData = useAutoRefresh({
    fetchFn: fetchDebates,
    initialData: [],
    intervalMs: 60000,
  });

  const debates = debatesData.data;

  // Annonces (polling 60s)
  const annoncesData = useAutoRefresh({
    fetchFn: fetchAnnonces,
    initialData: [],
    intervalMs: 60000,
  });

  // Top users (polling 5min)
  const topUsersData = useAutoRefresh({
    fetchFn: fetchTopUsers,
    initialData: [],
    intervalMs: 300000,
  });

  const topUsers = topUsersData.data;

  return (
    <main className="min-h-screen bg-bg">
      <LiveBanner count={newCount} onLoad={loadNewArticles} connected={connected} />
      <HeroSection userCount={statsData.data.users?.total || 0} />
      <TickerBand articles={trendingData.data} announcements={annoncesData.data} debates={debatesData.data} />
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
      <DebatesSection debates={debates} loading={debatesData.loading} />
      <AnnoncesSection annonces={annoncesData.data} loading={annoncesData.loading} />
      <SocialProofSection
        stats={statsData.data}
        topUsers={topUsers}
        loading={statsData.loading}
        lastUpdated={statsData.lastUpdated}
        isRefreshing={statsData.isRefreshing}
      />
      <HallOfFameSection topUsers={topUsers} loading={topUsersData.loading} />
    </main>
  );
}
