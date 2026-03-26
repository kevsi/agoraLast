import React from 'react';
import { HallOfFameCard } from '@/components/cards/HallOfFameCard';
import { forumAPI } from '@/lib/api';
import { Debat } from '@/types/debat';

export default async function HallOfFamePage() {
  let featuredContent: any[] = [];
  
  try {
    const res = await forumAPI.getDebates() as { data: any[]; meta: unknown };
    // Simuler du contenu featured avec différents types
    featuredContent = [
      {
        id: '1',
        title: "L'intelligence artificielle va-t-elle remplacer les développeurs ?",
        type: 'article',
        author: { username: 'techmaster', score: 2847 },
        zone: 'savoir',
        category: 'Technologie',
        rank: 1,
        views: 15420,
        likes: 892,
        shares: 234,
        comments: 156,
        reliabilityScore: 94,
        featuredDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        description: 'Une analyse complète de l\'impact de l\'IA sur le métier de développeur, avec des témoignages d\'experts et des prédictions pour les 10 prochaines années.',
        coverImage: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800',
        trophy: 'platinum',
        achievement: 'Meilleur article technique du mois',
      },
      {
        id: '2',
        title: 'Pour ou contre le télétravail permanent ?',
        type: 'debat',
        author: { username: 'worklife', score: 1923 },
        zone: 'forum',
        category: 'Société',
        rank: 2,
        views: 12350,
        likes: 654,
        shares: 189,
        comments: 423,
        votesCount: 2341,
        featuredDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        description: 'Un débat passionné sur les avantages et inconvénients du télétravail permanent, avec des arguments solides des deux côtés.',
        trophy: 'gold',
        achievement: 'Débat le plus participatif',
      },
      {
        id: '3',
        title: 'MacBook Pro M3 vs PC Gaming : Le duel ultime',
        type: 'avis',
        author: { username: 'gurutech', score: 1567 },
        zone: 'avis',
        category: 'Informatique',
        rank: 3,
        views: 9876,
        likes: 543,
        shares: 167,
        comments: 234,
        featuredDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        description: 'Comparaison détaillée entre le MacBook Pro M3 et les PC gaming haut de gamme, avec benchmarks et analyse prix/performance.',
        trophy: 'silver',
        achievement: 'Avis le plus utile',
      },
      {
        id: '4',
        title: 'Appartement Paris 16ème - Vue Tour Eiffel',
        type: 'annonce',
        author: { username: 'parisimmo', score: 1234 },
        zone: 'place',
        category: 'Immobilier',
        rank: 4,
        views: 7654,
        likes: 432,
        shares: 98,
        comments: 87,
        featuredDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        description: 'Magnifique appartement de 120m² avec vue dégagée sur la Tour Eiffel, dans un immeuble de standing.',
        trophy: 'bronze',
        achievement: 'Annonce la plus vue',
      },
      {
        id: '5',
        title: 'Les meilleurs restaurants vegan à Paris',
        type: 'article',
        author: { username: 'foodlover', score: 987 },
        zone: 'pulse',
        category: 'Culture',
        rank: 5,
        views: 6543,
        likes: 387,
        shares: 145,
        comments: 198,
        reliabilityScore: 89,
        featuredDate: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
        description: 'Guide complet des meilleures adresses vegan à Paris, testées et approuvées par notre communauté.',
        trophy: 'diamond',
        achievement: 'Guide le plus partagé',
      },
    ];
  } catch (error) {
    console.error('Error fetching hall-of-fame content:', error);
  }

  const stats = {
    total: featuredContent.length,
    totalViews: featuredContent.reduce((sum, item) => sum + (item.views || 0), 0),
    totalLikes: featuredContent.reduce((sum, item) => sum + (item.likes || 0), 0),
    totalComments: featuredContent.reduce((sum, item) => sum + (item.comments || 0), 0),
    topAuthor: featuredContent[0]?.author?.username || 'N/A',
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Header premium */}
      <div className="border-b border-gray-800 bg-gradient-to-r from-gray-900 via-yellow-900/10 to-gray-900">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="text-center mb-8">
            <h1 className="text-6xl font-black text-white mb-4 relative">
              <span className="relative z-10">
                🏆 <span className="text-yellow-400">Hall of Fame</span>
              </span>
              {/* Effet de brillance */}
              <div className="absolute inset-0 flex items-center justify-center opacity-20">
                <span className="text-8xl font-black text-yellow-500 animate-pulse">FAME</span>
              </div>
            </h1>
            <p className="text-xl text-gray-400 mb-6">
              Les meilleurs contenus du mois • Sélectionnés par la communauté
            </p>
            
            {/* Stats prestigieuses */}
            <div className="flex items-center justify-center gap-8 text-sm flex-wrap">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse"></span>
                <span className="text-gray-400">
                  <span className="text-white font-bold">{stats.total}</span> contenus featured
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-blue-400 rounded-full"></span>
                <span className="text-gray-400">
                  <span className="text-white font-bold">{stats.totalViews > 1000 ? `${Math.floor(stats.totalViews / 1000)}k` : stats.totalViews}</span> vues totales
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-red-400 rounded-full"></span>
                <span className="text-gray-400">
                  <span className="text-white font-bold">{stats.totalLikes > 1000 ? `${Math.floor(stats.totalLikes / 1000)}k` : stats.totalLikes}</span> likes totaux
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-green-400 rounded-full"></span>
                <span className="text-gray-400">
                  <span className="text-white font-bold">{stats.totalComments}</span> commentaires
                </span>
              </div>
            </div>
          </div>

          {/* Filtres par type */}
          <div className="flex items-center justify-center gap-4">
            <button className="px-4 py-2 bg-gradient-to-r from-yellow-500 to-amber-500 text-white font-bold rounded-lg hover:from-yellow-600 hover:to-amber-600 transition-all duration-300">
              🏆 Tout afficher
            </button>
            <button className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors">
              📰 Articles
            </button>
            <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
              💬 Débats
            </button>
            <button className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors">
              ⭐ Avis
            </button>
            <button className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors">
              🏪 Annonces
            </button>
          </div>
        </div>
      </div>

      {/* Podium spécial pour le top 3 */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">🏆 Podium d'excellence</h2>
          <p className="text-gray-400">Les 3 meilleurs contenus ce mois-ci</p>
        </div>
        
        <div className="grid gap-8 lg:grid-cols-3 mb-12">
          {/* 2ème place */}
          <div className="transform hover:scale-105 transition-transform duration-300">
            <div className="text-center mb-4">
              <div className="text-4xl font-black text-gray-300 mb-2">🥈</div>
              <div className="text-2xl font-bold text-gray-300">2ème</div>
            </div>
            {featuredContent[1] && <HallOfFameCard {...featuredContent[1]} />}
          </div>

          {/* 1ère place (plus grand) */}
          <div className="transform hover:scale-105 transition-transform duration-300 lg:scale-110">
            <div className="text-center mb-4">
              <div className="text-5xl font-black text-yellow-400 mb-2 animate-pulse">🏆</div>
              <div className="text-3xl font-bold text-yellow-400">Champion</div>
            </div>
            {featuredContent[0] && <HallOfFameCard {...featuredContent[0]} />}
          </div>

          {/* 3ème place */}
          <div className="transform hover:scale-105 transition-transform duration-300">
            <div className="text-center mb-4">
              <div className="text-4xl font-black text-orange-400 mb-2">🥉</div>
              <div className="text-2xl font-bold text-orange-400">3ème</div>
            </div>
            {featuredContent[2] && <HallOfFameCard {...featuredContent[2]} />}
          </div>
        </div>
      </div>

      {/* Autres contenus featured */}
      {featuredContent.length > 3 && (
        <div className="max-w-7xl mx-auto px-4 pb-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">⭐ Autres excellences</h2>
            <p className="text-gray-400">Également remarqués ce mois-ci</p>
          </div>
          
          <div className="grid gap-6 lg:grid-cols-2">
            {featuredContent.slice(3).map((content) => (
              <HallOfFameCard key={content.id} {...content} />
            ))}
          </div>
        </div>
      )}

      {/* Footer prestigieux */}
      <div className="border-t border-gray-800 bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center">
            <p className="text-gray-400 mb-4">
              🏆 Le Hall of Fame célèbre l'excellence de la communauté Agora
            </p>
            <p className="text-gray-500 text-sm mb-4">
              Chaque mois, les contenus les plus remarquables sont sélectionnés par la communauté et les modérateurs
            </p>
            
            {/* Méthodologie */}
            <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700 max-w-2xl mx-auto">
              <h3 className="text-lg font-bold text-white mb-4">📊 Méthodologie de sélection</h3>
              <div className="grid grid-cols-2 gap-4 text-sm text-gray-400">
                <div>
                  <p className="text-yellow-400 font-medium">📈 Engagement (40%)</p>
                  <p>Vues, likes, commentaires, partages</p>
                </div>
                <div>
                  <p className="text-yellow-400 font-medium">🎯 Qualité (30%)</p>
                  <p>Fiabilité, pertinence, originalité</p>
                </div>
                <div>
                  <p className="text-yellow-400 font-medium">👥 Communauté (20%)</p>
                  <p>Votes, signalements positifs</p>
                </div>
                <div>
                  <p className="text-yellow-400 font-medium">⏰ Tendances (10%)</p>
                  <p>Croissance, viralité, impact</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
