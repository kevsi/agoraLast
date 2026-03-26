import React from 'react';
import { ArenaCard } from '@/components/cards/ArenaCard';
import { forumAPI } from '@/lib/api';
import { Debat } from '@/types/debat';

export default async function ArenesPage() {
  let debats: any[] = [];
  
  try {
    const res = await forumAPI.getDebates() as { data: any[]; meta: unknown };
    // Filtrer les débats de catégorie "arenes" et ajouter des données simulées
    debats = res.data?.filter(d => d.category === 'arenes').map((debat, index) => ({
      ...debat,
      pourPercent: 45 + Math.random() * 20, // Simulation de votes
      isActive: index < 2, // Les 2 premiers sont actifs
      endTime: index < 2 ? new Date(Date.now() + Math.random() * 3600000 * 24).toISOString() : undefined,
      participants: Math.floor(Math.random() * 100) + 10,
      votesCount: Math.floor(Math.random() * 500) + 50,
    })) || [];
  } catch (error) {
    console.error('Error fetching arenes debates:', error);
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Header */}
      <div className="border-b border-gray-800 bg-[#111]">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="text-center mb-8">
            <h1 className="text-5xl font-black text-white mb-4">
              ⚔️ <span className="text-blue-400">Arènes</span>
            </h1>
            <p className="text-xl text-gray-400 mb-6">
              Débats structurés Pour vs Contre • Votez et défendez votre position
            </p>
            
            {/* Stats */}
            <div className="flex items-center justify-center gap-8 text-sm">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></span>
                <span className="text-gray-400">
                  <span className="text-white font-bold">{debats.filter(d => d.isActive).length}</span> combats en cours
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-blue-400 rounded-full"></span>
                <span className="text-gray-400">
                  <span className="text-white font-bold">{debats.length}</span> arènes totales
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-purple-400 rounded-full"></span>
                <span className="text-gray-400">
                  <span className="text-white font-bold">{debats.reduce((sum, d) => sum + (d.votesCount || 0), 0)}</span> votes totaux
                </span>
              </div>
            </div>
          </div>

          {/* Filtres rapides */}
          <div className="flex items-center justify-center gap-4">
            <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
              Tout afficher
            </button>
            <button className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors">
              Actifs uniquement
            </button>
            <button className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors">
              Terminés
            </button>
          </div>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {debats.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">⚔️</div>
            <h3 className="text-2xl font-bold text-white mb-2">Aucun débat en arène</h3>
            <p className="text-gray-400 mb-6">Lance le premier combat Pour/Contre</p>
            <button className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300">
              Créer une arène
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Arènes actives */}
            {debats.filter(d => d.isActive).length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-6">
                  <h2 className="text-2xl font-bold text-white">🔥 Combats en cours</h2>
                  <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded-full text-xs animate-pulse">
                    {debats.filter(d => d.isActive).length}
                  </span>
                </div>
                <div className="grid gap-6 lg:grid-cols-2">
                  {debats.filter(d => d.isActive).map((debat) => (
                    <ArenaCard key={debat.id} {...debat} />
                  ))}
                </div>
              </div>
            )}

            {/* Arènes terminées */}
            {debats.filter(d => !d.isActive).length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-6">
                  <h2 className="text-2xl font-bold text-white">📊 Résultats terminés</h2>
                  <span className="px-2 py-1 bg-gray-500/20 text-gray-400 rounded-full text-xs">
                    {debats.filter(d => !d.isActive).length}
                  </span>
                </div>
                <div className="grid gap-6 lg:grid-cols-2">
                  {debats.filter(d => !d.isActive).map((debat) => (
                    <ArenaCard key={debat.id} {...debat} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
