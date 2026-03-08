'use client';
import React, { useState } from 'react';
import { searchAPI } from '@/lib/api';

interface SearchResult {
  articles: any[];
  debates: any[];
  annonces: any[];
  users: any[];
}

export default function RecherchePage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError('');
    setResults(null);

    try {
      const data = await searchAPI.search(query);
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de recherche');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-8">
      <h1 className="text-3xl font-bold mb-4">Recherche</h1>
      <div className="flex mb-6">
        <input
          className="flex-1 px-3 py-2 rounded bg-gray-700 text-white"
          placeholder="Rechercher..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
        />
        <button
          className="ml-2 bg-yellow-400 text-gray-900 px-4 py-2 rounded disabled:opacity-50"
          onClick={handleSearch}
          disabled={loading}
        >
          {loading ? '...' : 'Go'}
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-500/20 text-red-400 rounded">
          {error}
        </div>
      )}

      {results && (
        <div className="space-y-6">
          {results.articles.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-3">Articles ({results.articles.length})</h2>
              <ul className="space-y-2">
                {results.articles.map((r, i) => (
                  <li key={i} className="text-gray-300 p-2 bg-gray-800 rounded">
                    {r.title || JSON.stringify(r)}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {results.debates.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-3">Débats ({results.debates.length})</h2>
              <ul className="space-y-2">
                {results.debates.map((r, i) => (
                  <li key={i} className="text-gray-300 p-2 bg-gray-800 rounded">
                    {r.title || JSON.stringify(r)}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {results.annonces.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-3">Annonces ({results.annonces.length})</h2>
              <ul className="space-y-2">
                {results.annonces.map((r, i) => (
                  <li key={i} className="text-gray-300 p-2 bg-gray-800 rounded">
                    {r.title || JSON.stringify(r)}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {results.users.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-3">Utilisateurs ({results.users.length})</h2>
              <ul className="space-y-2">
                {results.users.map((r, i) => (
                  <li key={i} className="text-gray-300 p-2 bg-gray-800 rounded">
                    {r.username || JSON.stringify(r)}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {results.articles.length === 0 && results.debates.length === 0 &&
           results.annonces.length === 0 && results.users.length === 0 && (
            <div className="text-center py-10 text-gray-500">
              <p className="text-4xl mb-4">🔍</p>
              <p className="font-bold text-white">Aucun résultat</p>
              <p className="text-sm mt-1">Essayez avec d'autres termes</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
