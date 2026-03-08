'use client';
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { votesAPI } from '@/lib/api';

export interface VerdictDuPeupleProps {
  articleId: string;
}

export const VerdictDuPeuple: React.FC<VerdictDuPeupleProps> = ({ articleId }) => {
  const { isAuthenticated } = useAuth();
  const [pour, setPour] = useState(0);
  const [contre, setContre] = useState(0);
  const [loading, setLoading] = useState(true);
  const [userVote, setUserVote] = useState<'pour' | 'contre' | null>(null);

  useEffect(() => {
    const fetchVotes = async () => {
      try {
        const data = await votesAPI.getByTarget(articleId, 'article');
        let pourCount = 0;
        let contreCount = 0;
        
        data.forEach((vote: any) => {
          if (vote.value === 1) pourCount++;
          else if (vote.value === -1) contreCount++;
        });
        
        setPour(pourCount);
        setContre(contreCount);
      } catch (error) {
        console.error('Error fetching votes:', error);
        setPour(0);
        setContre(0);
      } finally {
        setLoading(false);
      }
    };

    fetchVotes();
  }, [articleId]);

  const handleVote = async (value: 1 | -1) => {
    if (!isAuthenticated) return;

    try {
      await votesAPI.vote({
        targetId: articleId,
        targetType: 'article',
        value,
      });

      // Update local counts
      if (value === 1) {
        setPour(prev => prev + 1);
        setUserVote('pour');
      } else {
        setContre(prev => prev + 1);
        setUserVote('contre');
      }
    } catch (error) {
      console.error('Error voting:', error);
    }
  };

  if (loading) {
    return (
      <div className="mt-6">
        <h4 className="text-sm font-semibold text-white mb-2">Verdict du peuple</h4>
        <div className="w-full bg-gray-700 rounded-full h-4 animate-pulse"></div>
      </div>
    );
  }

  const total = pour + contre || 1;
  const pourPercent = Math.round((pour / total) * 100);
  const contrePercent = 100 - pourPercent;

  return (
    <div className="mt-6">
      <h4 className="text-sm font-semibold text-white mb-2">Verdict du peuple</h4>
      <div className="w-full bg-gray-700 rounded-full h-4 overflow-hidden mb-3">
        <div
          className="h-full bg-green-500 transition-all duration-300"
          style={{ width: `${pourPercent}%` }}
        />
        <div
          className="h-full bg-red-600 transition-all duration-300"
          style={{ width: `${contrePercent}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-gray-300 mb-3">
        <span>Pour {pourPercent}% ({pour})</span>
        <span>Contre {contrePercent}% ({contre})</span>
      </div>
      
      {isAuthenticated && !userVote && (
        <div className="flex space-x-2">
          <button
            onClick={() => handleVote(1)}
            className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm transition-colors"
          >
            Pour
          </button>
          <button
            onClick={() => handleVote(-1)}
            className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm transition-colors"
          >
            Contre
          </button>
        </div>
      )}
      
      {userVote && (
        <div className="text-center text-sm text-gray-400">
          Vous avez voté {userVote === 'pour' ? 'pour' : 'contre'}
        </div>
      )}
      
      {!isAuthenticated && (
        <div className="text-center text-sm text-gray-500">
          Connectez-vous pour voter
        </div>
      )}
    </div>
  );
};

export default VerdictDuPeuple;
