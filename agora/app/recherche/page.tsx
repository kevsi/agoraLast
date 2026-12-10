'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { searchAPI } from '@/lib/api';
import { ArticleAuthor } from '@/components/ui/ArticleAuthor';
import { CredibilityScore } from '@/components/reputation/CredibilityScore';

interface SearchResult {
  articles: any[];
  debates: any[];
  annonces: any[];
  users: any[];
}

const SearchIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

export default function RecherchePage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  // Charger l'historique de recherche
  useEffect(() => {
    const history = localStorage.getItem('searchHistory');
    if (history) {
      setSearchHistory(JSON.parse(history));
    }
  }, []);

  const handleSearch = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError('');
    setResults(null);

    try {
      const data = await searchAPI.search(query);
      setResults(data);
      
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
    try {
      setResults(await searchAPI.search(historyQuery));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de recherche');
    }
  };

  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem('searchHistory');
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Header */}
      <div className="border-b border-gray-800 bg-[#111]">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-black text-white mb-2">
              <span className="text-yellow-400">🔍</span> Recherche
            </h1>
            <p className="text-gray-400">Explorez tout le contenu d'Agora</p>
          </div>

          {/* Barre de recherche */}
          <div className="max-w-2xl mx-auto">
            <div className="relative">
              <div className="flex items-center bg-gray-800 border border-gray-700 rounded-xl overflow-hidden focus-within:border-yellow-400 transition-colors">
                <div className="pl-4">
                  <SearchIcon />
                </div>
                <input
                  className="flex-1 px-4 py-4 bg-transparent text-white placeholder-gray-500 outline-none text-lg"
                  placeholder="Rechercher des articles, débats, annonces..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
                <button
                  className="px-6 py-4 bg-yellow-400 text-gray-900 font-semibold hover:bg-yellow-500 transition-colors disabled:opacity-50"
                  onClick={handleSearch}
                  disabled={loading || !query.trim()}
                >
                  {loading ? '...' : 'Rechercher'}
                </button>
              </div>
            </div>

            {/* Historique de recherche */}
            {searchHistory.length > 0 && !query && (
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Recherches récentes</p>
                  <button
                    onClick={clearHistory}
                    className="text-xs text-gray-400 hover:text-white transition-colors"
                  >
                    Effacer
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {searchHistory.map((historyQuery, index) => (
                    <button
                      key={index}
                      onClick={() => handleHistoryClick(historyQuery)}
                      className="px-3 py-1 bg-gray-800 text-gray-300 rounded-full text-sm hover:bg-gray-700 hover:text-white transition-colors"
                    >
                      {historyQuery}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Résultats */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500/30 rounded-xl text-red-400">
            <div className="flex items-center gap-2">
              <span className="text-xl">❌</span>
              <span>{error}</span>
            </div>
          </div>
        )}

        {results && (
          <div className="space-y-8">
            {/* Articles */}
            {results.articles.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <h2 className="text-2xl font-bold text-white">📰 Articles</h2>
                  <span className="px-2 py-1 bg-yellow-400/20 text-yellow-400 rounded-full text-xs">
                    {results.articles.length}
                  </span>
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {results.articles.map((article) => (
                    <Link
                      key={article.id}
                      href={`/${article.zone}/${article.slug}`}
                      className="group block bg-[#151515] border border-gray-800 rounded-xl overflow-hidden hover:border-yellow-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-yellow-400/10"
                    >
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
                      <div className="p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs px-2 py-0.5 rounded bg-gray-800 text-gray-300">
                            {article.zone}
                          </span>
                          {article.category && (
                            <span className="text-xs px-2 py-0.5 rounded bg-yellow-400/20 text-yellow-400">
                              {article.category}
                            </span>
                          )}
                        </div>
                        <h3 className="font-bold text-white mb-2 line-clamp-2 group-hover:text-yellow-400 transition-colors">
                          {article.title}
                        </h3>
                        {article.excerpt && (
                          <p className="text-sm text-gray-400 line-clamp-2 mb-3">
                            {article.excerpt}
                          </p>
                        )}
                        <div className="flex items-center justify-between">
                          <ArticleAuthor article={article} size="sm" />
                          {article.reliabilityScore && article.reliabilityScore > 0 && (
                            <CredibilityScore score={article.reliabilityScore} size="sm" />
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Débats */}
            {results.debates.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <h2 className="text-2xl font-bold text-white">💬 Débats</h2>
                  <span className="px-2 py-1 bg-blue-400/20 text-blue-400 rounded-full text-xs">
                    {results.debates.length}
                  </span>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {results.debates.map((debat) => (
                    <Link
                      key={debat.id}
                      href={`/forum/${debat.id}`}
                      className="group block bg-[#151515] border border-gray-800 rounded-xl p-4 hover:border-blue-400/50 transition-all duration-300"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="font-bold text-white group-hover:text-blue-400 transition-colors">
                          {debat.title}
                        </h3>
                        <span className="text-xs px-2 py-1 bg-blue-400/20 text-blue-400 rounded">
                          Forum
                        </span>
                      </div>
                      {debat.description && (
                        <p className="text-sm text-gray-400 mb-3 line-clamp-2">
                          {debat.description}
                        </p>
                      )}
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>👥 {debat.participantCount || 0} participants</span>
                        <span>💭 {debat.votesCount || 0} votes</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Annonces */}
            {results.annonces.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <h2 className="text-2xl font-bold text-white">🏪 Annonces</h2>
                  <span className="px-2 py-1 bg-green-400/20 text-green-400 rounded-full text-xs">
                    {results.annonces.length}
                  </span>
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {results.annonces.map((annonce) => (
                    <Link
                      key={annonce.id}
                      href={`/place/${annonce.id}`}
                      className="group block bg-[#151515] border border-gray-800 rounded-xl p-4 hover:border-green-400/50 transition-all duration-300"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="font-bold text-white group-hover:text-green-400 transition-colors">
                          {annonce.title}
                        </h3>
                        <span className="text-xs px-2 py-1 bg-green-400/20 text-green-400 rounded">
                          Place
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        {annonce.category && <span>📁 {annonce.category}</span>}
                        {annonce.location && <span>📍 {annonce.location}</span>}
                        {annonce.price && <span>💰 {annonce.price}</span>}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Utilisateurs */}
            {results.users.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <h2 className="text-2xl font-bold text-white">👥 Utilisateurs</h2>
                  <span className="px-2 py-1 bg-purple-400/20 text-purple-400 rounded-full text-xs">
                    {results.users.length}
                  </span>
                </div>
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {results.users.map((user) => (
                    <Link
                      key={user.id}
                      href={`/profil/${user.username}`}
                      className="group flex items-center gap-3 p-3 bg-[#151515] border border-gray-800 rounded-xl hover:border-purple-400/50 transition-all duration-300"
                    >
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white font-bold">
                        {user.username?.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-white group-hover:text-purple-400 transition-colors">
                          @{user.username}
                        </p>
                        {user.score && (
                          <p className="text-xs text-gray-500">
                            🏆 {user.score} points
                          </p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Aucun résultat */}
            {results.articles.length === 0 && results.debates.length === 0 &&
             results.annonces.length === 0 && results.users.length === 0 && (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-2xl font-bold text-white mb-2">Aucun résultat</h3>
                <p className="text-gray-400">Essayez avec d'autres termes de recherche</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
