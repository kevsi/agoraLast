import React from 'react';
import Link from 'next/link';
import ShareButton from '@/components/ui/ShareButton';

export interface ChaosCardProps {
  id: string;
  title: string;
  description?: string;
  author: {
    username: string;
    avatar?: string;
  };
  votesCount: number;
  isVoted?: boolean;
  category?: string;
  status?: 'proposed' | 'voting' | 'selected' | 'rejected';
  createdAt: string;
  sharesCount?: number;
  heatLevel?: number; // 0-100, intensité du chaos
}

export const ChaosCard: React.FC<ChaosCardProps> = ({
  id,
  title,
  description,
  author,
  votesCount = 0,
  isVoted = false,
  category,
  status = 'proposed',
  createdAt,
  sharesCount = 0,
  heatLevel = 0,
}) => {
  const getHeatColor = (level: number) => {
    if (level >= 80) return 'from-red-500 to-orange-600';
    if (level >= 60) return 'from-orange-500 to-red-500';
    if (level >= 40) return 'from-yellow-500 to-orange-500';
    if (level >= 20) return 'from-green-500 to-yellow-500';
    return 'from-blue-500 to-green-500';
  };

  const getStatusBadge = () => {
    switch (status) {
      case 'voting':
        return (
          <div className="bg-purple-500/20 border border-purple-500/30 text-purple-400 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 animate-pulse">
            <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
            <span>EN VOTE</span>
          </div>
        );
      case 'selected':
        return (
          <div className="bg-green-500/20 border border-green-500/30 text-green-400 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-2">
            <span className="w-2 h-2 bg-green-400 rounded-full"></span>
            <span>SÉLECTIONNÉ</span>
          </div>
        );
      case 'rejected':
        return (
          <div className="bg-gray-500/20 border border-gray-500/30 text-gray-400 px-3 py-1.5 rounded-full text-xs font-bold">
            REJETÉ
          </div>
        );
      default:
        return (
          <div className="bg-yellow-500/20 border border-yellow-500/30 text-yellow-400 px-3 py-1.5 rounded-full text-xs font-bold">
            PROPOSÉ
          </div>
        );
    }
  };

  const getHeatIndicator = () => {
    if (heatLevel === 0) return null;
    
    return (
      <div className="flex items-center gap-1">
        <span className="text-xs text-gray-500">Chaos:</span>
        <div className="flex items-center gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                i < Math.ceil(heatLevel / 20)
                  ? 'bg-gradient-to-r from-orange-400 to-red-500'
                  : 'bg-gray-700'
              }`}
            />
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="group relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border border-gray-700 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl hover:shadow-orange-500/10 hover:scale-[1.02] transition-all duration-500">
      {/* Header avec statut et chaleur */}
      <div className="relative p-6 pb-4">
        {/* Badge statut */}
        <div className="absolute top-4 left-4">
          {getStatusBadge()}
        </div>

        {/* Indicateur de chaleur */}
        {heatLevel > 0 && (
          <div className="absolute top-4 right-4">
            <div className={`bg-gradient-to-r ${getHeatColor(heatLevel)} text-white px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 shadow-lg`}>
              <span>🔥</span>
              <span>{heatLevel}%</span>
            </div>
          </div>
        )}

        {/* Auteur */}
        <div className="flex items-center gap-3 pt-8 mb-4">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white font-bold text-sm">
            {author.username?.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="text-white font-medium">@{author.username}</p>
            <p className="text-gray-500 text-xs">
              {new Date(createdAt).toLocaleDateString('fr-FR')}
            </p>
          </div>
        </div>

        {/* Titre et description */}
        <h3 className="text-xl font-bold text-white mb-3 group-hover:text-orange-400 transition-colors line-clamp-2">
          {title}
        </h3>
        
        {description && (
          <p className="text-gray-400 text-sm mb-4 line-clamp-3 group-hover:text-gray-300 transition-colors">
            {description}
          </p>
        )}

        {/* Catégorie */}
        {category && (
          <span className="inline-block px-2 py-1 bg-orange-500/20 text-orange-400 rounded text-xs font-medium mb-4">
            {category}
          </span>
        )}
      </div>

      {/* Section de vote */}
      <div className="px-6 pb-4">
        <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-orange-400 text-sm font-bold">🌀 Chaos Votes</span>
              <span className="text-gray-400 text-xs">{votesCount} votes</span>
            </div>
            
            {getHeatIndicator()}
          </div>

          {/* Barre de chaos */}
          <div className="relative h-3 bg-gray-700 rounded-full overflow-hidden mb-3">
            <div
              className={`h-full bg-gradient-to-r ${getHeatColor(heatLevel)} transition-all duration-1000 relative`}
              style={{ width: `${Math.min(heatLevel, 100)}%` }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/20 animate-pulse"></div>
            </div>
          </div>

          {/* Bouton de vote */}
          <button
            className={`w-full py-3 rounded-xl font-bold transition-all duration-300 ${
              isVoted
                ? 'bg-orange-500/20 border border-orange-500/30 text-orange-400'
                : 'bg-gradient-to-r from-orange-500 to-red-500 text-white hover:from-orange-600 hover:to-red-600 hover:scale-105'
            }`}
          >
            {isVoted ? '✅ Vote enregistré' : '🔥 Voter pour le chaos'}
          </button>
        </div>
      </div>

      {/* Footer avec actions */}
      <div className="px-6 pb-6">
        <div className="flex items-center justify-between">
          <Link
            href={`/chaos-board/${id}`}
            className="text-orange-400 hover:text-orange-300 text-sm font-medium transition-colors"
          >
            Voir les détails →
          </Link>
          
          <ShareButton
            type="debat"
            id={id}
            title={title}
            sharesCount={sharesCount}
            size="sm"
          />
        </div>
      </div>

      {/* Effets visuels */}
      <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 to-red-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
      
      {/* Ligne inférieure animée */}
      <div className="absolute bottom-0 left-6 right-6 h-0.5 bg-gradient-to-r from-orange-500 to-red-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left rounded-full"></div>
      
      {/* Particules de chaos si chaleur élevée */}
      {heatLevel >= 60 && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-4 right-4 w-1 h-1 bg-orange-400 rounded-full animate-ping"></div>
          <div className="absolute bottom-4 left-4 w-1 h-1 bg-red-400 rounded-full animate-ping" style={{ animationDelay: '0.5s' }}></div>
          {heatLevel >= 80 && (
            <div className="absolute top-1/2 left-1/2 w-1 h-1 bg-yellow-400 rounded-full animate-ping" style={{ animationDelay: '1s' }}></div>
          )}
        </div>
      )}
    </div>
  );
};

export default ChaosCard;
