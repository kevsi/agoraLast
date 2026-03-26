import React from 'react';
import { ChaosCard } from '@/components/cards/ChaosCard';
import { forumAPI } from '@/lib/api';
import { Debat } from '@/types/debat';

export default async function ChaosBoardPage() {
  let chaosTopics: any[] = [];
  
  try {
    const res = await forumAPI.getDebates() as { data: any[]; meta: unknown };
    // Filtrer les débats de catégorie "chaos-board" et ajouter des données simulées
    chaosTopics = res.data?.filter(d => d.category === 'chaos-board').map((topic, index) => ({
      ...topic,
      author: {
        username: `user${index + 1}`,
        avatar: null,
      },
      heatLevel: Math.floor(Math.random() * 100), // Niveau de chaos aléatoire
      status: index === 0 ? 'voting' : index === 1 ? 'selected' : index < 4 ? 'proposed' : 'rejected',
      isVoted: Math.random() > 0.7, // 30% de chance d'avoir voté
      votesCount: Math.floor(Math.random() * 200) + 10,
      category: ['Technologie', 'Société', 'Politique', 'Culture', 'Science'][Math.floor(Math.random() * 5)],
      createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
    })) || [];
  } catch (error) {
    console.error('Error fetching chaos-board topics:', error);
  }

  // Trier par niveau de chaos (plus chaud en premier)
  chaosTopics.sort((a, b) => b.heatLevel - a.heatLevel);

  const stats = {
    total: chaosTopics.length,
    voting: chaosTopics.filter(t => t.status === 'voting').length,
    selected: chaosTopics.filter(t => t.status === 'selected').length,
    avgHeat: chaosTopics.length > 0 ? Math.round(chaosTopics.reduce((sum, t) => sum + t.heatLevel, 0) / chaosTopics.length) : 0,
    totalVotes: chaosTopics.reduce((sum, t) => sum + t.votesCount, 0),
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Header avec ambiance chaotique */}
      <div className="border-b border-gray-800 bg-gradient-to-r from-gray-900 via-orange-900/20 to-gray-900">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="text-center mb-8">
            <h1 className="text-6xl font-black text-white mb-4 relative">
              <span className="relative z-10">
                🌀 <span className="text-orange-400">Chaos Board</span>
              </span>
              {/* Effet de chaos */}
              <div className="absolute inset-0 flex items-center justify-center opacity-20">
                <span className="text-8xl font-black text-orange-500 animate-pulse">CHAOS</span>
              </div>
            </h1>
            <p className="text-xl text-gray-400 mb-6">
              Votez pour les sujets les plus chaotiques • Le chaos décide du prochain débat
            </p>
            
            {/* Stats chaotiques */}
            <div className="flex items-center justify-center gap-8 text-sm flex-wrap">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-orange-400 rounded-full animate-pulse"></span>
                <span className="text-gray-400">
                  <span className="text-white font-bold">{stats.total}</span> propositions
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-purple-400 rounded-full"></span>
                <span className="text-gray-400">
                  <span className="text-white font-bold">{stats.voting}</span> en vote
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-green-400 rounded-full"></span>
                <span className="text-gray-400">
                  <span className="text-white font-bold">{stats.selected}</span> sélectionnés
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-red-400 rounded-full"></span>
                <span className="text-gray-400">
                  <span className="text-white font-bold">{stats.avgHeat}%</span> chaos moyen
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-yellow-400 rounded-full"></span>
                <span className="text-gray-400">
                  <span className="text-white font-bold">{stats.totalVotes}</span> votes totaux
                </span>
              </div>
            </div>
          </div>

          {/* Boutons d'action chaotiques */}
          <div className="flex items-center justify-center gap-4">
            <button className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-xl hover:from-orange-600 hover:to-red-600 transition-all duration-300 hover:scale-105 animate-pulse">
              🔥 Proposer un sujet chaotique
            </button>
            <button className="px-6 py-3 bg-gray-800 text-gray-300 rounded-xl hover:bg-gray-700 transition-all duration-300">
              🎲 Voir les règles du chaos
            </button>
            <button className="px-6 py-3 bg-gray-800 text-gray-300 rounded-xl hover:bg-gray-700 transition-all duration-300">
              📊 Historique du chaos
            </button>
          </div>
        </div>
      </div>

      {/* Filtres par niveau de chaos */}
      <div className="border-b border-gray-800 bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <span className="text-gray-400 text-sm font-medium">Filtrer par chaos:</span>
            <button className="px-4 py-2 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-lg hover:from-red-600 hover:to-orange-600 transition-all duration-300">
              🔥 Extrême (80-100%)
            </button>
            <button className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors">
              🌶️ Élevé (60-80%)
            </button>
            <button className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors">
              ⚡ Modéré (40-60%)
            </button>
            <button className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors">
              😌 Calme (20-40%)
            </button>
            <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
              � Glacial (0-20%)
            </button>
            <button className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors">
              Tout afficher
            </button>
          </div>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {chaosTopics.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4 animate-bounce">🌀</div>
            <h3 className="text-2xl font-bold text-white mb-2">Le chaos est vide</h3>
            <p className="text-gray-400 mb-6">Proposez le premier sujet chaotique !</p>
            <button className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-xl hover:from-orange-600 hover:to-red-600 transition-all duration-300 hover:scale-105">
              🎲 Lancer le chaos
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Sujets en vote */}
            {chaosTopics.filter(t => t.status === 'voting').length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-6">
                  <h2 className="text-2xl font-bold text-white">🔥 Sujets en vote</h2>
                  <span className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded-full text-xs animate-pulse">
                    {chaosTopics.filter(t => t.status === 'voting').length}
                  </span>
                </div>
                <div className="grid gap-6 lg:grid-cols-2">
                  {chaosTopics.filter(t => t.status === 'voting').map((topic) => (
                    <ChaosCard key={topic.id} {...topic} />
                  ))}
                </div>
              </div>
            )}

            {/* Sujets les plus chauds */}
            {chaosTopics.filter(t => t.heatLevel >= 60).length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-6">
                  <h2 className="text-2xl font-bold text-white">🌶️ Sujets les plus chauds</h2>
                  <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded-full text-xs">
                    {chaosTopics.filter(t => t.heatLevel >= 60).length}
                  </span>
                </div>
                <div className="grid gap-6 lg:grid-cols-2">
                  {chaosTopics.filter(t => t.heatLevel >= 60 && t.status !== 'voting').map((topic) => (
                    <ChaosCard key={topic.id} {...topic} />
                  ))}
                </div>
              </div>
            )}

            {/* Autres propositions */}
            {chaosTopics.filter(t => t.heatLevel < 60 && t.status !== 'voting').length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-6">
                  <h2 className="text-2xl font-bold text-white">💭 Autres propositions</h2>
                  <span className="px-2 py-1 bg-gray-500/20 text-gray-400 rounded-full text-xs">
                    {chaosTopics.filter(t => t.heatLevel < 60 && t.status !== 'voting').length}
                  </span>
                </div>
                <div className="grid gap-6 lg:grid-cols-2">
                  {chaosTopics.filter(t => t.heatLevel < 60 && t.status !== 'voting').map((topic) => (
                    <ChaosCard key={topic.id} {...topic} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer chaotique */}
      <div className="border-t border-gray-800 bg-gray-900/50 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center">
            <p className="text-gray-400 mb-4">
              🌀 Le Chaos Board est alimenté par la communauté d'Agora
            </p>
            <p className="text-gray-500 text-sm">
              Les sujets les plus chaotiques sont sélectionnés chaque semaine pour devenir des débats officiels
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
