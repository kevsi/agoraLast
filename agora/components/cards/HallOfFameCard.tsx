import React from 'react';
import Link from 'next/link';
import ShareButton from '@/components/ui/ShareButton';
import { ArticleAuthor } from '@/components/ui/ArticleAuthor';

export interface HallOfFameCardProps {
  id: string;
  title: string;
  type: 'article' | 'debat' | 'annonce' | 'avis';
  author: {
    username: string;
    avatar?: string;
    score?: number;
  };
  zone?: string;
  category?: string;
  rank: number;
  views?: number;
  likes?: number;
  shares?: number;
  comments?: number;
  reliabilityScore?: number;
  votesCount?: number;
  featuredDate: string;
  description?: string;
  coverImage?: string;
  trophy?: 'gold' | 'silver' | 'bronze' | 'platinum' | 'diamond';
  achievement?: string;
}

export const HallOfFameCard: React.FC<HallOfFameCardProps> = ({
  id,
  title,
  type,
  author,
  zone,
  category,
  rank,
  views = 0,
  likes = 0,
  shares = 0,
  comments = 0,
  reliabilityScore,
  votesCount,
  featuredDate,
  description,
  coverImage,
  trophy = 'bronze',
  achievement,
}) => {
  const getTrophyColors = (trophyType: string) => {
    switch (trophyType) {
      case 'platinum':
        return 'from-gray-300 to-gray-400 border-gray-300';
      case 'diamond':
        return 'from-cyan-300 to-blue-400 border-cyan-300';
      case 'gold':
        return 'from-yellow-400 to-amber-500 border-yellow-400';
      case 'silver':
        return 'from-gray-300 to-gray-400 border-gray-300';
      case 'bronze':
        return 'from-orange-400 to-amber-600 border-orange-400';
      default:
        return 'from-gray-400 to-gray-500 border-gray-400';
    }
  };

  const getTrophyIcon = (trophyType: string) => {
    switch (trophyType) {
      case 'platinum':
        return '💎';
      case 'diamond':
        return '💠';
      case 'gold':
        return '🏆';
      case 'silver':
        return '🥈';
      case 'bronze':
        return '🥉';
      default:
        return '🏅';
    }
  };

  const getTypeIcon = (contentType: string) => {
    switch (contentType) {
      case 'article':
        return '📰';
      case 'debat':
        return '💬';
      case 'annonce':
        return '🏪';
      case 'avis':
        return '⭐';
      default:
        return '📄';
    }
  };

  const getTypeColor = (contentType: string) => {
    switch (contentType) {
      case 'article':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'debat':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'annonce':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'avis':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getRankDisplay = (rank: number) => {
    if (rank === 1) return '#1';
    if (rank === 2) return '#2';
    if (rank === 3) return '#3';
    return `#${rank}`;
  };

  const getRankColor = (rank: number) => {
    if (rank === 1) return 'text-yellow-400';
    if (rank === 2) return 'text-gray-300';
    if (rank === 3) return 'text-orange-400';
    return 'text-gray-500';
  };

  return (
    <div className="group relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border border-gray-700 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl hover:shadow-yellow-400/10 hover:scale-[1.02] transition-all duration-500">
      {/* Header avec rang et trophée */}
      <div className="relative p-6 pb-4">
        {/* Rang */}
        <div className="absolute top-4 left-4">
          <div className={`text-3xl font-black ${getRankColor(rank)} drop-shadow-lg`}>
            {getRankDisplay(rank)}
          </div>
        </div>

        {/* Trophée */}
        <div className="absolute top-4 right-4">
          <div className={`bg-gradient-to-r ${getTrophyColors(trophy)} text-white p-3 rounded-xl border shadow-lg`}>
            <span className="text-2xl">{getTrophyIcon(trophy)}</span>
          </div>
        </div>

        {/* Type de contenu */}
        <div className="flex items-center gap-3 pt-12 mb-4">
          <div className={`px-3 py-1.5 rounded-full text-xs font-bold border ${getTypeColor(type)}`}>
            <span className="mr-1">{getTypeIcon(type)}</span>
            {type}
          </div>
          {zone && (
            <span className="px-2 py-1 bg-gray-800 text-gray-300 rounded text-xs">
              {zone}
            </span>
          )}
          {category && (
            <span className="px-2 py-1 bg-gray-800 text-gray-300 rounded text-xs">
              {category}
            </span>
          )}
        </div>

        {/* Auteur */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center text-white font-bold text-sm shadow-lg">
            {author.username?.slice(0, 2).toUpperCase()}
          </div>
          <div className="flex-1">
            <p className="text-white font-medium">@{author.username}</p>
            <div className="flex items-center gap-2">
              {author.score && (
                <span className="text-xs text-yellow-400 font-medium">
                  🏆 {author.score}pts
                </span>
              )}
              <span className="text-gray-500 text-xs">
                Featured {new Date(featuredDate).toLocaleDateString('fr-FR')}
              </span>
            </div>
          </div>
        </div>

        {/* Titre et description */}
        <h3 className="text-xl font-bold text-white mb-3 group-hover:text-yellow-400 transition-colors line-clamp-2">
          {title}
        </h3>
        
        {description && (
          <p className="text-gray-400 text-sm mb-4 line-clamp-3 group-hover:text-gray-300 transition-colors">
            {description}
          </p>
        )}

        {/* Achievement */}
        {achievement && (
          <div className="mb-4">
            <div className="bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border border-yellow-500/30 rounded-lg p-3">
              <p className="text-yellow-400 text-xs font-bold text-center">
                🏅 {achievement}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Image si disponible */}
      {coverImage && (
        <div className="px-6 pb-4">
          <div className="relative h-40 rounded-xl overflow-hidden">
            <img
              src={coverImage}
              alt={title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            
            {/* Badge Hall of Fame sur l'image */}
            <div className="absolute top-2 left-2 bg-gradient-to-r from-yellow-400 to-amber-500 text-black px-3 py-1 rounded-full text-xs font-bold shadow-lg">
              ⭐ HALL OF FAME
            </div>
          </div>
        </div>
      )}

      {/* Statistiques */}
      <div className="px-6 pb-4">
        <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
          <div className="grid grid-cols-2 gap-4 text-center">
            {/* Vues */}
            <div>
              <div className="text-2xl font-bold text-white mb-1">
                {views > 1000 ? `${Math.floor(views / 1000)}k` : views}
              </div>
              <div className="text-xs text-gray-400">👁️ Vues</div>
            </div>

            {/* Likes */}
            <div>
              <div className="text-2xl font-bold text-white mb-1">
                {likes > 1000 ? `${Math.floor(likes / 1000)}k` : likes}
              </div>
              <div className="text-xs text-gray-400">❤️ Likes</div>
            </div>

            {/* Comments */}
            <div>
              <div className="text-2xl font-bold text-white mb-1">{comments}</div>
              <div className="text-xs text-gray-400">💬 Commentaires</div>
            </div>

            {/* Spécifique au type */}
            <div>
              <div className="text-2xl font-bold text-white mb-1">
                {type === 'debat' ? votesCount : reliabilityScore ? `${reliabilityScore}%` : shares}
              </div>
              <div className="text-xs text-gray-400">
                {type === 'debat' ? '🗳️ Votes' : reliabilityScore ? '🎯 Fiabilité' : '🔗 Partages'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer avec actions */}
      <div className="px-6 pb-6">
        <div className="flex items-center justify-between">
          <Link
            href={`/${type === 'article' ? (zone || 'pulse') : type === 'debat' ? 'forum' : type}/${id}`}
            className="text-yellow-400 hover:text-yellow-300 font-medium transition-colors flex items-center gap-2"
          >
            Voir le contenu
            <span className="text-sm">→</span>
          </Link>
          
          <ShareButton
            type={type === 'article' ? 'article' : 'debat'}
            id={id}
            title={title}
            sharesCount={shares}
            size="sm"
          />
        </div>
      </div>

      {/* Effets visuels premium */}
      <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/5 to-amber-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
      
      {/* Ligne inférieure dorée */}
      <div className="absolute bottom-0 left-6 right-6 h-0.5 bg-gradient-to-r from-yellow-400 to-amber-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left rounded-full"></div>
      
      {/* Éclats de brillance pour les top 3 */}
      {rank <= 3 && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-4 right-4 w-1 h-1 bg-yellow-400 rounded-full animate-ping"></div>
          <div className="absolute bottom-4 left-4 w-1 h-1 bg-amber-400 rounded-full animate-ping" style={{ animationDelay: '0.5s' }}></div>
          {rank === 1 && (
            <div className="absolute top-1/2 left-1/2 w-1 h-1 bg-yellow-300 rounded-full animate-ping" style={{ animationDelay: '1s' }}></div>
          )}
        </div>
      )}
    </div>
  );
};

export default HallOfFameCard;
