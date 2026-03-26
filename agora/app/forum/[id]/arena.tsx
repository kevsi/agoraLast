'use client';
import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { forumAPI } from '@/lib/api';
import ShareButton from '@/components/ui/ShareButton';

interface ArenaDetail {
  id: string;
  title: string;
  description?: string;
  pourPercent: number;
  contrePercent: number;
  pourCount: number;
  contreCount: number;
  participants: number;
  isActive: boolean;
  endTime?: string;
  category?: string;
  votesCount: number;
}

export default function ArenaDetailPage() {
  const params = useParams();
  const id = params.id as string;
  
  const [arena, setArena] = useState<ArenaDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [userVote, setUserVote] = useState<'pour' | 'contre' | null>(null);
  const [hasVoted, setHasVoted] = useState(false);

  useEffect(() => {
    const fetchArena = async () => {
      try {
        // Simuler les données pour l'instant
        const mockArena: ArenaDetail = {
          id,
          title: "Les IA devraient-elles avoir les mêmes droits que les humains ?",
          description: "Débat sur la reconnaissance juridique et sociale des intelligences artificielles dans notre société.",
          pourPercent: 62,
          contrePercent: 38,
          pourCount: 842,
          contreCount: 516,
          participants: 1358,
          isActive: true,
          endTime: new Date(Date.now() + 3600000 * 2).toISOString(),
          category: "Technologie & Éthique",
          votesCount: 1358,
        };
        
        setArena(mockArena);
      } catch (error) {
        console.error('Error fetching arena:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchArena();
    }
  }, [id]);

  const handleVote = async (choice: 'pour' | 'contre') => {
    if (hasVoted || !arena) return;
    
    // Simuler le vote
    const newPourCount = choice === 'pour' ? arena.pourCount + 1 : arena.pourCount;
    const newContreCount = choice === 'contre' ? arena.contreCount + 1 : arena.contreCount;
    const newTotal = newPourCount + newContreCount;
    
    setArena({
      ...arena,
      pourCount: newPourCount,
      contreCount: newContreCount,
      votesCount: newTotal,
      pourPercent: Math.round((newPourCount / newTotal) * 100),
      contrePercent: Math.round((newContreCount / newTotal) * 100),
      participants: arena.participants + 1,
    });
    
    setUserVote(choice);
    setHasVoted(true);
  };

  const getTimeRemaining = () => {
    if (!arena?.endTime) return null;
    
    const endTime = new Date(arena.endTime).getTime();
    const now = new Date().getTime();
    const remaining = endTime - now;
    
    if (remaining <= 0) return 'Terminé';
    
    const hours = Math.floor(remaining / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${hours}h ${minutes}min`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-400"></div>
      </div>
    );
  }

  if (!arena) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">⚔️</div>
          <h2 className="text-2xl font-bold text-white mb-2">Arène non trouvée</h2>
          <p className="text-gray-400">Cette arène n'existe pas</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Header */}
      <div className="border-b border-gray-800 bg-[#111]">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-3 py-1.5 rounded-full text-xs font-bold">
                ⚔️ Arène
              </div>
              {arena.category && (
                <div className="bg-blue-500/20 text-blue-400 px-3 py-1.5 rounded-full text-xs font-medium">
                  {arena.category}
                </div>
              )}
            </div>
            
            <ShareButton
              type="debat"
              id={arena.id}
              title={arena.title}
              sharesCount={0}
              size="md"
              meta={{ pourPercent: arena.pourPercent }}
            />
          </div>
          
          <h1 className="text-3xl font-bold text-white mb-4">{arena.title}</h1>
          
          {arena.description && (
            <p className="text-gray-400 text-lg mb-6">{arena.description}</p>
          )}
          
          {/* Stats et timer */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6 text-sm text-gray-400">
              <span>👥 {arena.participants} participants</span>
              <span>🗳️ {arena.votesCount} votes</span>
            </div>
            
            {arena.isActive && arena.endTime && (
              <div className="flex items-center gap-2 bg-red-500/20 border border-red-500/30 text-red-400 px-4 py-2 rounded-full">
                <span className="w-2 h-2 bg-red-400 rounded-full animate-pulse"></span>
                <span className="font-medium">{getTimeRemaining()}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Zone de vote */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Côté POUR */}
          <div className={`relative ${userVote === 'pour' ? 'ring-2 ring-green-400 ring-offset-2 ring-offset-[#0a0a0a] rounded-2xl' : ''}`}>
            <div className="bg-gradient-to-br from-green-500/10 to-green-600/10 border border-green-500/30 rounded-2xl p-8 hover:from-green-500/20 hover:to-green-600/20 transition-all duration-300">
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-green-400 mb-2">POUR</h3>
                <p className="text-gray-300 text-sm">Vous êtes d'accord avec cette proposition</p>
              </div>
              
              <div className="text-center mb-6">
                <div className="text-5xl font-bold text-white mb-2">{arena.pourPercent}%</div>
                <div className="text-gray-400">
                  <span className="text-2xl font-bold text-green-400">{arena.pourCount}</span> votes
                </div>
              </div>
              
              {/* Barre de progression */}
              <div className="h-4 bg-gray-800 rounded-full overflow-hidden mb-6">
                <div 
                  className="h-full bg-gradient-to-r from-green-400 to-green-600 transition-all duration-1000"
                  style={{ width: `${arena.pourPercent}%` }}
                ></div>
              </div>
              
              {/* Bouton de vote */}
              {!hasVoted ? (
                <button
                  onClick={() => handleVote('pour')}
                  className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white font-bold py-4 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 hover:scale-105"
                >
                  VOTE POUR
                </button>
              ) : userVote === 'pour' ? (
                <div className="w-full bg-green-500/20 border border-green-500/30 text-green-400 font-bold py-4 rounded-xl text-center">
                  ✅ Vous avez voté POUR
                </div>
              ) : (
                <div className="w-full bg-gray-800 text-gray-500 font-bold py-4 rounded-xl text-center">
                  Vote déjà effectué
                </div>
              )}
            </div>
          </div>

          {/* Côté CONTRE */}
          <div className={`relative ${userVote === 'contre' ? 'ring-2 ring-red-400 ring-offset-2 ring-offset-[#0a0a0a] rounded-2xl' : ''}`}>
            <div className="bg-gradient-to-br from-red-500/10 to-red-600/10 border border-red-500/30 rounded-2xl p-8 hover:from-red-500/20 hover:to-red-600/20 transition-all duration-300">
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-red-400 mb-2">CONTRE</h3>
                <p className="text-gray-300 text-sm">Vous n'êtes pas d'accord avec cette proposition</p>
              </div>
              
              <div className="text-center mb-6">
                <div className="text-5xl font-bold text-white mb-2">{arena.contrePercent}%</div>
                <div className="text-gray-400">
                  <span className="text-2xl font-bold text-red-400">{arena.contreCount}</span> votes
                </div>
              </div>
              
              {/* Barre de progression */}
              <div className="h-4 bg-gray-800 rounded-full overflow-hidden mb-6">
                <div 
                  className="h-full bg-gradient-to-r from-red-400 to-red-600 transition-all duration-1000"
                  style={{ width: `${arena.contrePercent}%` }}
                ></div>
              </div>
              
              {/* Bouton de vote */}
              {!hasVoted ? (
                <button
                  onClick={() => handleVote('contre')}
                  className="w-full bg-gradient-to-r from-red-500 to-red-600 text-white font-bold py-4 rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-300 hover:scale-105"
                >
                  VOTE CONTRE
                </button>
              ) : userVote === 'contre' ? (
                <div className="w-full bg-red-500/20 border border-red-500/30 text-red-400 font-bold py-4 rounded-xl text-center">
                  ✅ Vous avez voté CONTRE
                </div>
              ) : (
                <div className="w-full bg-gray-800 text-gray-500 font-bold py-4 rounded-xl text-center">
                  Vote déjà effectué
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Section commentaires ou discussions */}
        <div className="mt-12 bg-gray-900/50 border border-gray-800 rounded-2xl p-8">
          <h3 className="text-xl font-bold text-white mb-4">💬 Arguments et discussions</h3>
          <p className="text-gray-400 mb-6">
            Partagez vos arguments et débattre avec les autres participants
          </p>
          
          {/* Placeholder pour les commentaires */}
          <div className="text-center py-8 text-gray-500">
            <div className="text-4xl mb-4">💬</div>
            <p>Les discussions seront bientôt disponibles</p>
          </div>
        </div>
      </div>
    </div>
  );
}
