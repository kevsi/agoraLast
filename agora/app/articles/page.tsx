'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Loader2,
  Package,
  PackageOpen,
  RotateCcw,
  X,
} from 'lucide-react';
import { articlesAPI } from '@/lib/api';
import { Article } from '@/types/article';
import { buttonStyles } from '@/components/ui/button-styles';
import { decodeEntities, zoneLabel, cn } from '@/lib/utils';

/**
 * Une taille par article, apparemment aléatoire mais **stable** : un hash de l'id évite le
 * décalage entre le rendu serveur et le client (et les cartes qui sautent à chaque filtrage).
 * ~20 % de cartes larges, ~30 % de cartes hautes, le reste normal.
 */
function cardVariant(id: number): 'wide' | 'tall' | 'normal' {
  const hash = Math.imul(id ^ (id >>> 16), 2654435761) >>> 0;
  const n = hash % 10;
  if (n < 2) return 'wide';
  if (n < 5) return 'tall';
  return 'normal';
}

/** Signature canonique des paramètres qui pilotent la liste (ordre indépendant). */
function urlSignature(params: { get(name: string): string | null }): string {
  return [
    params.get('page') || '1',
    params.get('zone') || '',
    params.get('category') || '',
    params.get('sourceName') || '',
  ].join('|');
}

interface ArticleFilters {
  zone?: string;
  category?: string;
  search?: string;
  sourceName?: string;
}

// Categories available
const CATEGORIES = [
  { value: '', label: 'Toutes les catégories' },
  { value: 'ACTUALITES', label: 'Actualités' },
  { value: 'TUTORIELS', label: 'Tutoriels' },
  { value: 'ANNONCES', label: 'Annonces' },
  { value: 'AVIS', label: 'Avis' },
];

// Zones available
const ZONES = [
  { value: '', label: 'Toutes les zones' },
  { value: 'pulse', label: 'Pulse (Actualités)' },
  { value: 'savoir', label: 'Savoir (Tutoriels)' },
  { value: 'avis', label: 'Avis (Culture)' },
  { value: 'place', label: 'Place (Annonces)' },
  { value: 'forum', label: 'Forum (Débats)' },
];

// Popular sources
const SOURCES = [
  { value: '', label: 'Toutes les sources' },
  { value: 'Le Monde', label: 'Le Monde' },
  { value: 'BBC News', label: 'BBC News' },
  { value: 'France 24', label: 'France 24' },
  { value: 'Le Figaro', label: 'Le Figaro' },
  { value: 'Reuters', label: 'Reuters' },
  { value: 'TechCrunch', label: 'TechCrunch' },
  { value: 'The Verge', label: 'The Verge' },
  { value: '01net', label: '01net' },
  { value: 'AlloCiné', label: 'AlloCiné' },
  { value: 'Jeuxvideo.com', label: 'Jeuxvideo.com' },
  { value: 'WikiHow', label: 'WikiHow' },
  { value: 'Instructables', label: 'Instructables' },
  { value: 'SeLoger', label: 'SeLoger' },
  { value: 'PAP', label: 'PAP' },
];

const fieldClass =
  'h-11 w-full rounded-sm border border-line bg-surface-1 px-3 text-sm text-ink placeholder:text-ink-subtle outline-none transition-colors duration-150 focus:border-accent';
const labelClass = 'mb-1.5 block text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-ink-subtle';

export default function ArticlesExplorerPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const prevPageRef = useRef<number>(0);
  // Dernière signature de filtres appliquée localement : évite un second fetch quand on vient
  // de modifier soi-même l'URL (handleFilterChange / handlePageChange).
  const appliedUrlRef = useRef(urlSignature(searchParams));

  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [showAll, setShowAll] = useState(false); // Nouvel état pour afficher tout
  const limit = showAll ? 10000 : 20; // Limite élevée pour "tout afficher"

  // Filters - initialize from URL params
  const [filters, setFilters] = useState<ArticleFilters>({
    zone: '',
    category: '',
    search: '',
    sourceName: '',
  });

  // Initialize filters from URL on mount
  // Volontairement joué une seule fois : les changements suivants passent par `handleFilterChange`.
  useEffect(() => {
    const zone = searchParams.get('zone') || '';
    const category = searchParams.get('category') || '';
    const sourceName = searchParams.get('sourceName') || '';
    const pageParam = parseInt(searchParams.get('page') || '1', 10);

    setFilters({ zone, category, search: '', sourceName });
    setPage(pageParam);
    prevPageRef.current = pageParam;
    fetchArticles(pageParam, { zone, category, search: '', sourceName });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run on mount

  // Navigation externe vers `/articles?…` (ex. sous-menu du header) : la page est déjà montée,
  // donc l'effet d'initialisation ne rejoue pas. On resynchronise filters + page + liste.
  useEffect(() => {
    const current = urlSignature(searchParams);
    if (appliedUrlRef.current === current) return;
    appliedUrlRef.current = current;

    const zone = searchParams.get('zone') || '';
    const category = searchParams.get('category') || '';
    const sourceName = searchParams.get('sourceName') || '';
    const pageParam = parseInt(searchParams.get('page') || '1', 10) || 1;
    const next = { zone, category, search: '', sourceName };
    setFilters(next);
    setPage(pageParam);
    prevPageRef.current = pageParam;
    fetchArticles(pageParam, next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Scroll to top when page changes
  useEffect(() => {
    const currentPage = parseInt(searchParams.get('page') || '1', 10);
    if (prevPageRef.current !== currentPage && currentPage > 0) {
      prevPageRef.current = currentPage;
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      });
    }
  }, [searchParams]);

  const updateURL = useCallback(
    (newPage: number, newFilters: ArticleFilters) => {
      const params = new URLSearchParams();
      if (newPage > 1) params.set('page', newPage.toString());
      if (newFilters.zone) params.set('zone', newFilters.zone);
      if (newFilters.category) params.set('category', newFilters.category);
      if (newFilters.sourceName) params.set('sourceName', newFilters.sourceName);

      const queryString = params.toString();
      appliedUrlRef.current = urlSignature(params);
      router.push(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
    },
    [pathname, router],
  );

  const fetchArticles = async (pageNum: number = 1, filterState?: ArticleFilters) => {
    setLoading(true);
    setError('');

    // Use provided filters or current state
    const activeFilters = filterState ?? filters;

    try {
      // Build query params
      const params: Record<string, string | number> = {
        page: showAll ? 1 : pageNum, // Toujours page 1 si on affiche tout
        limit,
      };

      if (activeFilters.zone) params.zone = activeFilters.zone;
      if (activeFilters.category) params.category = activeFilters.category;
      if (activeFilters.sourceName) params.sourceName = activeFilters.sourceName;
      // Note: search would require additional API endpoint or filtering on client side

      const res = (await articlesAPI.getAll(params)) as {
        data: Article[];
        meta?: { total?: number };
      };
      setArticles(res.data || []);
      setTotal(res.meta?.total || 0);
      if (!showAll) {
        setPage(pageNum);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  // Filter change handler - reset to page 1 when filter changes
  const handleFilterChange = (key: keyof ArticleFilters, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    // Reset to page 1 when filter changes
    const newPage = 1;
    setPage(newPage);
    prevPageRef.current = 1;
    updateURL(newPage, newFilters);
    fetchArticles(newPage, newFilters);
    // Scroll to top immediately
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  // Toggle show all mode
  const handleToggleShowAll = () => {
    setShowAll(!showAll);
    setPage(1); // Reset page when toggling
    fetchArticles(1, filters);
  };

  // Pagination handler
  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;
    updateURL(newPage, filters);
    fetchArticles(newPage);
  };

  // Client-side search filtering (for when search is used)
  const filteredArticles = filters.search
    ? articles.filter(
        a =>
          a.title?.toLowerCase().includes(filters.search!.toLowerCase()) ||
          a.excerpt?.toLowerCase().includes(filters.search!.toLowerCase()),
      )
    : articles;

  const totalPages = showAll ? 1 : Math.ceil(total / limit);

  const activeFilters = [
    filters.category && {
      key: 'category' as const,
      label: CATEGORIES.find(c => c.value === filters.category)?.label ?? filters.category,
    },
    filters.zone && {
      key: 'zone' as const,
      label: ZONES.find(z => z.value === filters.zone)?.label ?? filters.zone,
    },
    filters.sourceName && { key: 'sourceName' as const, label: filters.sourceName },
  ].filter(Boolean) as { key: keyof ArticleFilters; label: string }[];

  return (
    <div className="min-h-screen bg-bg">
      {/* En-tête */}
      <section className="border-b border-line bg-surface-1 py-10">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <div className="mb-3 flex items-center gap-2.5">
                <span aria-hidden="true" className="h-px w-6 bg-accent" />
                <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-accent">
                  Explorer
                </span>
              </div>
              <h1 className="text-h1 font-semibold leading-[1.1] text-ink">Tous les articles</h1>
              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-ink-muted">
                {total > 0
                  ? `${total.toLocaleString()} publication${total > 1 ? 's' : ''} disponible${total > 1 ? 's' : ''}${showAll ? ' · mode « tout afficher »' : ''}`
                  : 'Parcourez toutes les publications d’AGORA.'}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <button
                type="button"
                onClick={handleToggleShowAll}
                className={buttonStyles(showAll ? 'secondary' : 'outline', 'md')}
              >
                {showAll ? (
                  <>
                    <Package className="size-4" aria-hidden="true" />
                    Pagination (20 / page)
                  </>
                ) : (
                  <>
                    <PackageOpen className="size-4" aria-hidden="true" />
                    Afficher tout
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Filtres */}
      <section className="border-b border-line bg-bg py-6">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <label htmlFor="filter-search" className={labelClass}>
                Rechercher
              </label>
              <input
                id="filter-search"
                type="text"
                placeholder="Rechercher dans les titres…"
                value={filters.search}
                onChange={e => handleFilterChange('search', e.target.value)}
                className={fieldClass}
              />
            </div>

            <div>
              <label htmlFor="filter-category" className={labelClass}>
                Catégorie
              </label>
              <select
                id="filter-category"
                value={filters.category}
                onChange={e => handleFilterChange('category', e.target.value)}
                className={fieldClass}
              >
                {CATEGORIES.map(cat => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-zone" className={labelClass}>
                Zone
              </label>
              <select
                id="filter-zone"
                value={filters.zone}
                onChange={e => handleFilterChange('zone', e.target.value)}
                className={fieldClass}
              >
                {ZONES.map(zone => (
                  <option key={zone.value} value={zone.value}>
                    {zone.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-source" className={labelClass}>
                Source
              </label>
              <select
                id="filter-source"
                value={filters.sourceName}
                onChange={e => handleFilterChange('sourceName', e.target.value)}
                className={fieldClass}
              >
                {SOURCES.map(source => (
                  <option key={source.value} value={source.value}>
                    {source.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Filtres actifs */}
          {activeFilters.length > 0 ? (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs text-ink-subtle">Filtres actifs :</span>
              {activeFilters.map(({ key, label }) => (
                <span
                  key={key}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-2 px-3 py-1 text-xs text-ink-muted"
                >
                  {label}
                  <button
                    type="button"
                    onClick={() => handleFilterChange(key, '')}
                    aria-label={`Retirer le filtre ${label}`}
                    className="text-ink-subtle transition-colors duration-150 hover:text-ink"
                  >
                    <X aria-hidden="true" className="size-3" />
                  </button>
                </span>
              ))}
              <button
                type="button"
                onClick={() => {
                  const newFilters = { zone: '', category: '', search: '', sourceName: '' };
                  setFilters(newFilters);
                  setPage(1);
                  prevPageRef.current = 1;
                  updateURL(1, newFilters);
                  fetchArticles(1, newFilters);
                  window.scrollTo({ top: 0, behavior: 'auto' });
                }}
                className="inline-flex items-center gap-1.5 text-xs text-ink-muted underline-offset-4 transition-colors duration-150 hover:text-ink hover:underline"
              >
                <RotateCcw aria-hidden="true" className="size-3" />
                Réinitialiser
              </button>
            </div>
          ) : null}
        </div>
      </section>

      {/* Résultats */}
      <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 aria-hidden="true" className="size-8 animate-spin text-accent" />
            <span className="sr-only">Chargement des articles</span>
          </div>
        ) : error ? (
          <div className="py-20 text-center">
            <AlertTriangle aria-hidden="true" className="mx-auto size-7 text-zone-pulse" />
            <p className="mt-4 text-sm text-ink-muted">{error}</p>
            <button type="button" onClick={() => handlePageChange(page)} className={buttonStyles('secondary', 'md', 'mt-4')}>
              Réessayer
            </button>
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="py-20 text-center">
            <Inbox aria-hidden="true" className="mx-auto size-8 text-ink-subtle" />
            <h2 className="mt-4 text-h4 font-semibold text-ink">Aucun article trouvé</h2>
            <p className="mt-1 text-sm text-ink-muted">Essayez avec d’autres filtres.</p>
          </div>
        ) : (
          <>
            {/* Compte de résultats */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-ink-muted">
                Affichage de{' '}
                <span className="font-semibold tabular-nums text-ink">{filteredArticles.length}</span>{' '}
                article{filteredArticles.length > 1 ? 's' : ''}
                {!showAll && total > limit ? (
                  <span className="text-ink-subtle"> sur {total.toLocaleString()} au total</span>
                ) : null}
                {filters.search ? (
                  <span>
                    {' '}
                    pour « <span className="text-accent">{filters.search}</span> »
                  </span>
                ) : null}
              </p>
              {!showAll && total > limit ? (
                <button type="button" onClick={handleToggleShowAll} className={buttonStyles('secondary', 'sm')}>
                  Afficher tout ({total.toLocaleString()})
                </button>
              ) : null}
            </div>

            {/* Grille à dimensions variables, stables par article */}
            <div className="grid grid-flow-row-dense gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredArticles.map(article => {
                const variant = cardVariant(article.id);
                const wide = variant === 'wide';
                const imageClass =
                  variant === 'tall'
                    ? 'h-56'
                    : wide
                    ? 'h-40 md:h-full md:min-h-52 md:w-2/5'
                    : 'h-40';

                return (
                  <Link
                    key={article.id}
                    href={`/${article.zone}/${article.slug}`}
                    className={cn(
                      'group flex flex-col overflow-hidden rounded-md border border-line bg-surface-1 transition-colors duration-200 ease-out hover:border-line-strong',
                      wide && 'md:col-span-2 md:flex-row',
                    )}
                  >
                    {article.coverImage ? (
                      <div className={cn('relative shrink-0 overflow-hidden bg-surface-2', imageClass)}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- couvertures distantes : l'hôte amont peut répondre 403 */}
                        <img
                          src={article.coverImage}
                          alt={article.title}
                          className="size-full object-cover"
                          onError={e => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      </div>
                    ) : null}

                    <div className={cn('flex flex-1 flex-col p-4', wide && 'md:min-w-0')}>
                      <div className="mb-2 flex flex-wrap gap-2">
                        <span className="rounded-xs bg-surface-2 px-2 py-0.5 text-xs text-ink-subtle">
                          {zoneLabel(article.zone)}
                        </span>
                        {article.category ? (
                          <span className="rounded-xs bg-accent/10 px-2 py-0.5 text-xs text-accent">
                            {article.category}
                          </span>
                        ) : null}
                      </div>

                      <h3
                        className={cn(
                          'font-semibold leading-snug text-ink transition-colors duration-150 group-hover:text-accent',
                          variant === 'normal' ? 'line-clamp-2 text-h4' : 'line-clamp-3 text-h4',
                        )}
                      >
                        {decodeEntities(article.title)}
                      </h3>

                      {article.excerpt ? (
                        <p
                          className={cn(
                            'mt-2 leading-relaxed text-ink-muted',
                            variant === 'normal' ? 'line-clamp-2 text-sm' : 'line-clamp-3 text-sm',
                          )}
                        >
                          {decodeEntities(article.excerpt)}
                        </p>
                      ) : null}

                      <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-xs text-ink-subtle">
                        <span className="truncate">
                          {article.author?.username ? `@${article.author.username}` : article.sourceName || 'AGORA'}
                        </span>
                        <span className="shrink-0">
                          {article.createdAt ? new Date(article.createdAt).toLocaleDateString('fr-FR') : ''}
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Pagination */}
            {!showAll && totalPages > 1 ? (
              <nav aria-label="Pagination des articles" className="mt-8 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page <= 1}
                  className={buttonStyles('secondary', 'sm')}
                >
                  <ChevronLeft aria-hidden="true" className="size-4" />
                  Précédent
                </button>
                <span className="text-sm tabular-nums text-ink-muted">
                  Page {page} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page >= totalPages}
                  className={buttonStyles('secondary', 'sm')}
                >
                  Suivant
                  <ChevronRight aria-hidden="true" className="size-4" />
                </button>
              </nav>
            ) : null}
          </>
        )}
      </section>
    </div>
  );
}