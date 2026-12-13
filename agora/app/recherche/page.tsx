'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CheckCircle2,
  FolderOpen,
  History,
  Loader2,
  MapPin,
  Newspaper,
  Search,
  SearchX,
  Store,
  Swords,
  ThumbsDown,
  ThumbsUp,
  Trophy,
  Users,
  XCircle,
} from 'lucide-react';
import { searchAPI } from '@/lib/api';
import type { SearchResults } from '@/types';
import { ArticleAuthor } from '@/components/ui/ArticleAuthor';
import { CredibilityScore } from '@/components/reputation/CredibilityScore';
import { decodeEntities, zoneLabel } from '@/lib/utils';

/**
 * `/search` renvoie, pour les débats, une projection plus pauvre que `types/debat.ts` :
 * mesurée au curl, elle porte `pourCount`/`contreCount`/`status` et **aucun** `slug`, `author`,
 * `votesCount` ni `participantCount`. On décrit ce qui est réellement envoyé plutôt que de lire
 * des champs absents — l'ancienne version affichait « 0 participants / 0 votes » pour tout le monde.
 */
interface SearchDebat {
  id: number;
  title: string;
  description?: string;
  status?: string;
  pourCount?: number;
  contreCount?: number;
}

type SearchPayload = Omit<SearchResults, 'debates'> & { debates: SearchDebat[] };

/** L'API range les annonces par code anglais : on les nomme en français. */
const ANNONCE_CATEGORY_LABELS: Record<string, string> = {
  job: 'Emploi',
  rent: 'Location',
  sale: 'Vente',
  collaboration: 'Collaboration',
  service: 'Service',
  other: 'Autre',
};

function annonceCategoryLabel(category: string): string {
  return ANNONCE_CATEGORY_LABELS[category.toLowerCase()] ?? category;
}

/** « 80000 » → « 80 000 € ». Une valeur non numérique (« Sur devis ») passe telle quelle. */
function formatPrice(price: string): string {
  const value = Number(price);
  if (!Number.isFinite(value)) return price;
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(value);
}

const sectionTitle = 'flex flex-wrap items-center gap-2.5';
const badge =
  'rounded-full border border-line bg-surface-2 px-2 py-0.5 text-xs font-semibold tabular-nums text-ink-muted';
const cardLink =
  'group flex flex-col overflow-hidden rounded-md border border-line bg-surface-1 transition-colors duration-200 ease-out hover:border-line-strong';
const chip =
  'rounded-full border border-line bg-surface-2 px-3 py-1 text-sm text-ink-muted transition-colors duration-150 hover:border-line-strong hover:text-ink';

export default function RecherchePage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  // L'historique est lu au premier focus, dans un gestionnaire d'événement : sur le serveur
  // `localStorage` n'existe pas, et le lire dans un effet au montage ferait diverger le rendu
  // client du rendu serveur (et déclencherait un rendu en cascade).
  const loadHistory = () => {
    const raw = localStorage.getItem('searchHistory');
    if (!raw) return;
    try {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        setSearchHistory(parsed.filter((h): h is string => typeof h === 'string'));
      }
    } catch {
      localStorage.removeItem('searchHistory');
    }
  };

  const handleSearch = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError('');
    setResults(null);

    try {
      const data = await searchAPI.search(query);
      setResults({ ...data, debates: data.debates as unknown as SearchDebat[] });

      // Ajouter à l'historique
      const newHistory = [query, ...searchHistory.filter(h => h !== query)].slice(0, 5);
      setSearchHistory(newHistory);
      localStorage.setItem('searchHistory', JSON.stringify(newHistory));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de recherche');
    } finally {
      setLoading(false);
    }
  };

  const handleHistoryClick = async (historyQuery: string) => {
    setQuery(historyQuery);
    setLoading(true);
    setError('');
    try {
      const data = await searchAPI.search(historyQuery);
      setResults({ ...data, debates: data.debates as unknown as SearchDebat[] });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de recherche');
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem('searchHistory');
  };

  const empty =
    results !== null &&
    results.articles.length === 0 &&
    results.debates.length === 0 &&
    results.annonces.length === 0 &&
    results.users.length === 0;

  return (
    <div className="min-h-screen bg-bg">
      {/* En-tête + recherche */}
      <section className="border-b border-line bg-surface-1 py-10">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-8 text-center">
            <div className="mb-3 flex items-center justify-center gap-2.5">
              <span aria-hidden="true" className="h-px w-6 bg-accent" />
              <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-accent">
                Recherche
              </span>
              <span aria-hidden="true" className="h-px w-6 bg-accent" />
            </div>
            <h1 className="text-h1 font-semibold leading-[1.1] text-ink">Que cherches-tu ?</h1>
            <p className="reading-copy mt-2 text-sm text-ink-muted">Explorez tout le contenu d’AGORA.</p>
          </div>

          <div className="mx-auto max-w-2xl">
            <div className="flex items-center overflow-hidden rounded-sm border border-line bg-bg transition-colors duration-150 focus-within:border-accent">
              <span className="pl-4 text-ink-subtle">
                <Search aria-hidden="true" className="size-5" />
              </span>
              <label htmlFor="search-input" className="sr-only">
                Rechercher des articles, débats, annonces ou membres
              </label>
              <input
                id="search-input"
                type="search"
                className="min-w-0 flex-1 bg-transparent px-4 py-4 text-base text-ink outline-none placeholder:text-ink-subtle"
                placeholder="Rechercher des articles, débats, annonces…"
                value={query}
                onFocus={loadHistory}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleSearch();
                }}
              />
              <button
                type="button"
                onClick={handleSearch}
                disabled={loading || !query.trim()}
                className="inline-flex h-[3.25rem] items-center gap-2 bg-accent px-6 text-sm font-medium text-accent-ink transition-colors duration-150 hover:bg-accent/90 disabled:pointer-events-none disabled:opacity-45"
              >
                {loading ? (
                  <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                ) : (
                  <Search aria-hidden="true" className="size-4" />
                )}
                Rechercher
              </button>
            </div>

            {/* Historique */}
            {searchHistory.length > 0 && !query ? (
              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between gap-4">
                  <p className="flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-ink-subtle">
                    <History aria-hidden="true" className="size-3.5" />
                    Recherches récentes
                  </p>
                  <button
                    type="button"
                    onClick={clearHistory}
                    className="text-xs text-ink-muted transition-colors duration-150 hover:text-ink"
                  >
                    Effacer
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {searchHistory.map(historyQuery => (
                    <button
                      key={historyQuery}
                      type="button"
                      onClick={() => handleHistoryClick(historyQuery)}
                      className={chip}
                    >
                      {historyQuery}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Résultats */}
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        {error ? (
          <div className="mb-6 flex items-center gap-2 rounded-md border border-zone-pulse/30 bg-zone-pulse/10 p-4 text-sm text-zone-pulse">
            <AlertTriangle aria-hidden="true" className="size-4" />
            {error}
          </div>
        ) : null}

        {results ? (
          <div className="space-y-10">
            {/* Articles */}
            {results.articles.length > 0 ? (
              <section>
                <div className={`${sectionTitle} mb-4`}>
                  <Newspaper aria-hidden="true" className="size-5 text-accent" />
                  <h2 className="text-h3 font-semibold text-ink">Articles</h2>
                  <span className={badge}>{results.articles.length}</span>
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {results.articles.map(article => (
                    <Link key={article.id} href={`/${article.zone}/${article.slug}`} className={cardLink}>
                      {article.coverImage ? (
                        <div className="relative h-40 overflow-hidden bg-surface-2">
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
                      <div className="flex flex-1 flex-col p-4">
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
                        <h3 className="line-clamp-2 text-h4 font-semibold leading-snug text-ink transition-colors duration-150 group-hover:text-accent">
                          {decodeEntities(article.title)}
                        </h3>
                        {article.excerpt ? (
                          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-muted">
                            {decodeEntities(article.excerpt)}
                          </p>
                        ) : null}
                        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                          <ArticleAuthor article={article} size="sm" />
                          {article.reliabilityScore && article.reliabilityScore > 0 ? (
                            <CredibilityScore score={article.reliabilityScore} size="sm" />
                          ) : null}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Débats */}
            {results.debates.length > 0 ? (
              <section>
                <div className={`${sectionTitle} mb-4`}>
                  <Swords aria-hidden="true" className="size-5 text-accent" />
                  <h2 className="text-h3 font-semibold text-ink">Débats</h2>
                  <span className={badge}>{results.debates.length}</span>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {results.debates.map(debat => (
                    <Link key={debat.id} href={`/forum/${debat.id}`} className={`${cardLink} p-4`}>
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <h3 className="text-h4 font-semibold leading-snug text-ink transition-colors duration-150 group-hover:text-accent">
                          {decodeEntities(debat.title)}
                        </h3>
                        <span className="shrink-0 rounded-xs bg-surface-2 px-2 py-1 text-xs text-ink-subtle">
                          Forum
                        </span>
                      </div>
                      {debat.description ? (
                        <p className="mb-3 line-clamp-2 text-sm leading-relaxed text-ink-muted">
                          {decodeEntities(debat.description)}
                        </p>
                      ) : null}
                      <div className="mt-auto flex flex-wrap items-center gap-4 text-xs text-ink-subtle">
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <ThumbsUp aria-hidden="true" className="size-3.5" />
                          {debat.pourCount ?? 0} pour
                        </span>
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <ThumbsDown aria-hidden="true" className="size-3.5" />
                          {debat.contreCount ?? 0} contre
                        </span>
                        {debat.status ? (
                          <span className="inline-flex items-center gap-1.5">
                            {debat.status === 'open' ? (
                              <CheckCircle2 aria-hidden="true" className="size-3.5" />
                            ) : (
                              <XCircle aria-hidden="true" className="size-3.5" />
                            )}
                            {debat.status === 'open' ? 'Ouvert' : 'Clôturé'}
                          </span>
                        ) : null}
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Annonces */}
            {results.annonces.length > 0 ? (
              <section>
                <div className={`${sectionTitle} mb-4`}>
                  <Store aria-hidden="true" className="size-5 text-accent" />
                  <h2 className="text-h3 font-semibold text-ink">Annonces</h2>
                  <span className={badge}>{results.annonces.length}</span>
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {results.annonces.map(annonce => (
                    <Link key={annonce.id} href={`/place/${annonce.id}`} className={`${cardLink} p-4`}>
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <h3 className="text-h4 font-semibold leading-snug text-ink transition-colors duration-150 group-hover:text-accent">
                          {decodeEntities(annonce.title)}
                        </h3>
                        <span className="shrink-0 rounded-xs bg-surface-2 px-2 py-1 text-xs text-ink-subtle">
                          Place
                        </span>
                      </div>
                      <div className="mt-auto flex flex-wrap items-center gap-4 text-xs text-ink-subtle">
                        {annonce.category ? (
                          <span className="inline-flex items-center gap-1.5">
                            <FolderOpen aria-hidden="true" className="size-3.5" />
                            {annonceCategoryLabel(annonce.category)}
                          </span>
                        ) : null}
                        {annonce.location ? (
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin aria-hidden="true" className="size-3.5" />
                            {annonce.location}
                          </span>
                        ) : null}
                        {annonce.price ? (
                          <span className="inline-flex items-center gap-1.5 tabular-nums">
                            {/* Pas d'icône devise : `Intl` écrit déjà « 80 000 € ». */}
                            {formatPrice(annonce.price)}
                          </span>
                        ) : null}
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Utilisateurs */}
            {results.users.length > 0 ? (
              <section>
                <div className={`${sectionTitle} mb-4`}>
                  <Users aria-hidden="true" className="size-5 text-accent" />
                  <h2 className="text-h3 font-semibold text-ink">Membres</h2>
                  <span className={badge}>{results.users.length}</span>
                </div>
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {results.users.map(user => (
                    <Link
                      key={user.id}
                      href={`/profil/${user.username}`}
                      className="group flex items-center gap-3 rounded-md border border-line bg-surface-1 p-3 transition-colors duration-200 hover:border-line-strong"
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-3 text-sm font-semibold text-accent">
                        {user.username?.slice(0, 2).toUpperCase()}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink transition-colors duration-150 group-hover:text-accent">
                          @{user.username}
                        </p>
                        {user.reputation ? (
                          <p className="inline-flex items-center gap-1 text-xs tabular-nums text-ink-subtle">
                            <Trophy aria-hidden="true" className="size-3" />
                            {user.reputation} points
                          </p>
                        ) : null}
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Aucun résultat */}
            {empty ? (
              <div className="py-20 text-center">
                <SearchX aria-hidden="true" className="mx-auto size-8 text-ink-subtle" />
                <h2 className="mt-4 text-h4 font-semibold text-ink">Aucun résultat</h2>
                <p className="mt-1 text-sm text-ink-muted">Essayez avec d’autres termes de recherche.</p>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}