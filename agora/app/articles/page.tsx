'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { articlesAPI } from '@/lib/api';
import { Article } from '@/types/article';
import Link from 'next/link';
import Image from 'next/image';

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

export default function ArticlesExplorerPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const prevPageRef = useRef<number>(0);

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
  useEffect(() => {
    const zone = searchParams.get('zone') || '';
    const category = searchParams.get('category') || '';
    const sourceName = searchParams.get('sourceName') || '';
    const pageParam = parseInt(searchParams.get('page') || '1', 10);
    
    setFilters({ zone, category, search: '', sourceName });
    setPage(pageParam);
    prevPageRef.current = pageParam;
    fetchArticles(pageParam, { zone, category, search: '', sourceName });
  }, []); // Only run on mount

  // Scroll to top when page changes
  useEffect(() => {
    const currentPage = parseInt(searchParams.get('page') || '1', 10);
    if (prevPageRef.current !== currentPage && currentPage > 0) {
      prevPageRef.current = currentPage;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [searchParams]);

  const updateURL = useCallback((newPage: number, newFilters: ArticleFilters) => {
    const params = new URLSearchParams();
    if (newPage > 1) params.set('page', newPage.toString());
    if (newFilters.zone) params.set('zone', newFilters.zone);
    if (newFilters.category) params.set('category', newFilters.category);
    if (newFilters.sourceName) params.set('sourceName', newFilters.sourceName);
    
    const queryString = params.toString();
    router.push(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
  }, [pathname, router]);

  const fetchArticles = async (pageNum: number = 1, filterState?: ArticleFilters) => {
    setLoading(true);
    setError('');

    // Use provided filters or current state
    const activeFilters = filterState ?? filters;

    try {
      // Build query params
      const params: any = {
        page: showAll ? 1 : pageNum, // Toujours page 1 si on affiche tout
        limit,
      };
      
      if (activeFilters.zone) params.zone = activeFilters.zone;
      if (activeFilters.category) params.category = activeFilters.category;
      if (activeFilters.sourceName) params.sourceName = activeFilters.sourceName;
      // Note: search would require additional API endpoint or filtering on client side
      
      const res = await articlesAPI.getAll(params) as { data: Article[]; meta: any };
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
    ? articles.filter(a => 
        a.title?.toLowerCase().includes(filters.search!.toLowerCase()) ||
        a.excerpt?.toLowerCase().includes(filters.search!.toLowerCase())
      )
    : articles;

  const totalPages = showAll ? 1 : Math.ceil(total / limit);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Hero Section */}
      <section className="relative py-12 overflow-hidden border-b border-gray-800">
        <div className="absolute inset-0 opacity-5">
          <h1 className="text-9xl font-black text-yellow-500 tracking-wider">EXPLORER</h1>
        </div>
        <div className="relative max-w-7xl mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-black mb-2">
            <span className="text-yellow-400">Explorer</span> les articles
          </h1>
          <p className="text-gray-400 text-lg">
            Parcourez toutes les publications d'Agora • {total} articles disponibles
            {showAll && <span className="ml-2 text-green-400">• Mode "Tout afficher" activé</span>}
          </p>
          {/* Toggle Show All Button */}
          <div className="mt-4">
            <button
              onClick={handleToggleShowAll}
              className={`px-6 py-2 rounded-lg font-medium transition-all ${
                showAll 
                  ? 'bg-green-600 hover:bg-green-700 text-white' 
                  : 'bg-gray-700 hover:bg-gray-600 text-white'
              }`}
            >
              {showAll ? '📦 Mode pagination (20/page)' : '📄 Afficher tous les articles'}
            </button>
          </div>
        </div>
      </section>

      {/* Filters Section */}
      <section className="bg-[#111] border-b border-gray-800 py-6">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Search */}
            <div className="lg:col-span-2">
              <label className="block text-xs text-gray-500 mb-1 uppercase tracking-wider">
                Rechercher
              </label>
              <input
                type="text"
                placeholder="Rechercher dans les titres..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-yellow-400 transition-colors"
              />
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-xs text-gray-500 mb-1 uppercase tracking-wider">
                Catégorie
              </label>
              <select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-yellow-400 transition-colors"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
            </div>

            {/* Zone Filter */}
            <div>
              <label className="block text-xs text-gray-500 mb-1 uppercase tracking-wider">
                Zone
              </label>
              <select
                value={filters.zone}
                onChange={(e) => handleFilterChange('zone', e.target.value)}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-yellow-400 transition-colors"
              >
                {ZONES.map(zone => (
                  <option key={zone.value} value={zone.value}>{zone.label}</option>
                ))}
              </select>
            </div>

            {/* Source Filter */}
            <div>
              <label className="block text-xs text-gray-500 mb-1 uppercase tracking-wider">
                Source
              </label>
              <select
                value={filters.sourceName}
                onChange={(e) => handleFilterChange('sourceName', e.target.value)}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-yellow-400 transition-colors"
              >
                {SOURCES.map(source => (
                  <option key={source.value} value={source.value}>{source.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Active Filters Display */}
          {(filters.category || filters.zone || filters.sourceName || filters.search) && (
            <div className="mt-4 flex flex-wrap gap-2 items-center">
              <span className="text-xs text-gray-500">Filtres actifs:</span>
              {filters.category && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-yellow-400/20 text-yellow-400 border border-yellow-400/30">
                  {CATEGORIES.find(c => c.value === filters.category)?.label}
                  <button 
                    onClick={() => handleFilterChange('category', '')}
                    className="ml-2 hover:text-white"
                  >
                    ×
                  </button>
                </span>
              )}
              {filters.zone && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-blue-400/20 text-blue-400 border border-blue-400/30">
                  {ZONES.find(z => z.value === filters.zone)?.label}
                  <button 
                    onClick={() => handleFilterChange('zone', '')}
                    className="ml-2 hover:text-white"
                  >
                    ×
                  </button>
                </span>
              )}
              {filters.sourceName && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-purple-400/20 text-purple-400 border border-purple-400/30">
                  {filters.sourceName}
                  <button 
                    onClick={() => handleFilterChange('sourceName', '')}
                    className="ml-2 hover:text-white"
                  >
                    ×
                  </button>
                </span>
              )}
              <button
                onClick={() => {
                  const newFilters = { zone: '', category: '', search: '', sourceName: '' };
                  setFilters(newFilters);
                  setPage(1);
                  prevPageRef.current = 1;
                  updateURL(1, newFilters);
                  fetchArticles(1, newFilters);
                  window.scrollTo({ top: 0, behavior: 'auto' });
                }}
                className="text-xs text-gray-400 hover:text-white underline"
              >
                Réinitialiser
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Results Section */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-400"></div>
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <div className="text-4xl mb-4">❌</div>
            <p className="text-red-400">{error}</p>
            <button 
              onClick={() => handlePageChange(page)}
              className="mt-4 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700"
            >
              Réessayer
            </button>
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📭</div>
            <h2 className="text-2xl font-bold text-white mb-2">Aucun article trouvé</h2>
            <p className="text-gray-400">Essayez avec d'autres filtres</p>
          </div>
        ) : (
          <>
            {/* Results count */}
            <div className="flex justify-between items-center mb-6">
              <p className="text-gray-400">
                {showAll ? (
                  <>
                    Affichage de <span className="text-white font-bold">{filteredArticles.length}</span> articles 
                    <span className="text-green-400 ml-2">• Tous les articles chargés</span>
                  </>
                ) : (
                  <>
                    Affichage de <span className="text-white font-bold">{filteredArticles.length}</span> articles
                    {total > limit && (
                      <span className="text-gray-500 ml-2">sur {total} total</span>
                    )}
                  </>
                )}
                {filters.search && (
                  <span> pour "<span className="text-yellow-400">{filters.search}</span>"</span>
                )}
              </p>
              {!showAll && total > limit && (
                <button
                  onClick={handleToggleShowAll}
                  className="text-sm px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                >
                  Afficher tout ({total} articles)
                </button>
              )}
            </div>

            {/* Articles Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredArticles.map((article, idx) => (
                <Link
                  key={article.id}
                  href={`/${article.zone}/${article.slug}`}
                  className="group block bg-[#151515] border border-gray-800 rounded-xl overflow-hidden hover:border-yellow-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-yellow-400/10"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  {/* Image */}
                  {article.coverImage && (
                    <div className="h-40 relative overflow-hidden">
                      <img
                        src={article.coverImage}
                        alt={article.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    </div>
                  )}
                  
                  {/* Content */}
                  <div className="p-4">
                    {/* Badges */}
                    <div className="flex flex-wrap gap-2 mb-2">
                      <span className="text-xs px-2 py-0.5 rounded bg-gray-800 text-gray-300">
                        {article.zone}
                      </span>
                      {article.category && (
                        <span className="text-xs px-2 py-0.5 rounded bg-yellow-400/20 text-yellow-400">
                          {article.category}
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <h3 className="font-bold text-white mb-2 line-clamp-2 group-hover:text-yellow-400 transition-colors">
                      {article.title}
                    </h3>

                    {/* Excerpt */}
                    {article.excerpt && (
                      <p className="text-sm text-gray-400 line-clamp-2 mb-3">
                        {article.excerpt}
                      </p>
                    )}

                    {/* Footer */}
                    <div className="flex justify-between items-center text-xs text-gray-500">
                      <span>@{article.author?.username || article.sourceName || '未知'}</span>
                      <span>{article.createdAt ? new Date(article.createdAt).toLocaleDateString('fr-FR') : ''}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination - cachée en mode "tout afficher" */}
            {!showAll && totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                <button
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page <= 1}
                  className="px-4 py-2 bg-gray-800 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700"
                >
                  Précédent
                </button>
                <span className="px-4 py-2 text-gray-400">
                  Page {page} / {totalPages}
                </span>
                <button
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page >= totalPages}
                  className="px-4 py-2 bg-gray-800 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700"
                >
                  Suivant
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
