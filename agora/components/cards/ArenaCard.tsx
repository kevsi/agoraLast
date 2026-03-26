import React from 'react';
import Link from 'next/link';
import ShareButton from '@/components/ui/ShareButton';

export interface ArenaCardProps {
  title: string;
  id: string;
  description?: string;
  participants?: number;
  votesCount?: number;
  pourPercent?: number;
  contrePercent?: number;
  category?: string;
  sharesCount?: number;
  isActive?: boolean;
  endTime?: string;
}

export const ArenaCard: React.FC<ArenaCardProps> = ({
  title,
  id,
  description,
  participants = 0,
  votesCount = 0,
  pourPercent = 50,
  contrePercent = 50,
  category,
  sharesCount = 0,
  isActive = false,
  endTime,
}) => {
  const pourCount = Math.round((votesCount * pourPercent) / 100);
  const contreCount = votesCount - pourCount;
  
  return (
    <div className="group relative bg-gradient-to-br from-gray-900 to-gray-950 border border-gray-800 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl hover:shadow-blue-500/20 hover:scale-[1.02] transition-all duration-500">
      {/* Header avec statut */}
      <div className="relative p-6 pb-4">
        {/* Badge Arène */}
        <div className="absolute top-4 left-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 shadow-lg">
          <span>⚔️</span>
          <span>Arène</span>
          {isActive && (
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
          )}
        </div>

        {/* Timer si actif */}
        {isActive && endTime && (
          <div className="absolute top-4 right-4 bg-red-500/20 border border-red-500/30 text-red-400 px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1">
            <span className="w-2 h-2 bg-red-400 rounded-full animate-pulse"></span>
            <span>EN COURS</span>
          </div>
        )}

        {/* Titre */}
        <div className="pt-8">
          <h3 className="text-xl font-bold text-white mb-3 group-hover:text-blue-400 transition-colors line-clamp-2">
            {title}
          </h3>
          
          {description && (
            <p className="text-gray-400 text-sm mb-4 line-clamp-2 group-hover:text-gray-300 transition-colors">
              {description}
            </p>
          )}

          {/* Catégorie */}
          {category && (
            <span className="inline-block px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-xs font-medium mb-4">
              {category}
            </span>
          )}
        </div>
      </div>

      {/* Section Pour/Contre */}
      <div className="px-6 pb-4">
        <div className="grid grid-cols-2 gap-4 mb-4">
          {/* Côté POUR */}
          <div className="relative">
            <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 hover:bg-green-500/20 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-green-400 font-bold text-sm">POUR</span>
                <span className="text-green-400 text-xs font-medium">{pourPercent}%</span>
              </div>
              <div className="text-white font-bold text-lg">{pourCount}</div>
              <div className="text-gray-400 text-xs">votes</div>
              
              {/* Barre de progression */}
              <div className="mt-2 h-1 bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-green-400 to-green-500 transition-all duration-500"
                  style={{ width: `${pourPercent}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Côté CONTRE */}
          <div className="relative">
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 hover:bg-red-500/20 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-red-400 font-bold text-sm">CONTRE</span>
                <span className="text-red-400 text-xs font-medium">{contrePercent}%</span>
              </div>
              <div className="text-white font-bold text-lg">{contreCount}</div>
              <div className="text-gray-400 text-xs">votes</div>
              
              {/* Barre de progression */}
              <div className="mt-2 h-1 bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-red-400 to-red-500 transition-all duration-500"
                  style={{ width: `${contrePercent}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Statistiques */}
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>👥 {participants} participants</span>
          <span>🗳️ {votesCount} votes totaux</span>
        </div>
      </div>

      {/* Footer avec actions */}
      <div className="px-6 pb-6">
        <div className="flex items-center justify-between">
          <Link
            href={`/forum/${id}`}
            className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold py-3 px-6 rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 text-center hover:scale-105"
          >
            {isActive ? 'Rejoindre le combat' : 'Voir les résultats'}
          </Link>
          
          <div className="ml-3">
            <ShareButton
              type="debat"
              id={id}
              title={title}
              sharesCount={sharesCount}
              size="sm"
              meta={{ pourPercent }}
            />
          </div>
        </div>
      </div>

      {/* Effet de brillance au hover */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
      
      {/* Ligne inférieure animée */}
      <div className="absolute bottom-0 left-6 right-6 h-0.5 bg-gradient-to-r from-blue-500 to-purple-600 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left rounded-full"></div>
    </div>
  );
};

export default ArenaCard;
