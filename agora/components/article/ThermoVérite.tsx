// #12 Thermometer of Truth Component
// Displays article reliability score with voting buttons
'use client';
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { reliabilityAPI } from '@/lib/api';

interface ThermoVériteProps {
  articleId: number;
}

export const ThermoVérite: React.FC<ThermoVériteProps> = ({ articleId }) => {
  const { user } = useAuth();
  const [score, setScore] = useState<number>(0);
  const [votes, setVotes] = useState<number>(0);
  const [userVote, setUserVote] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Fetch initial reliability data
    const fetchData = async () => {
      try {
        const data = await reliabilityAPI.getScore(articleId);
        setScore(data.score);
        setVotes(data.votes);
        setUserVote(data.userVote);
      } catch (error) {
        console.error('Error fetching reliability data:', error);
      }
    };
    fetchData();
  }, [articleId]);

  const handleVote = async (vote: 'fiable' | 'douteux' | 'faux') => {
    if (!user) {
      // Redirect to login
      window.location.href = '/auth/login';
      return;
    }

    setLoading(true);
    try {
      const data = await reliabilityAPI.vote(articleId, vote);
      setScore(data.score);
      setVotes(data.votes);
      setUserVote(data.userVote);
    } catch (error: any) {
      console.error('Error voting:', error);
      // If it's a token expiration error, the fetchAPI will handle redirect
      // Otherwise, show a user-friendly message
      if (error.message && !error.message.includes('expirée')) {
        alert('Erreur lors du vote. Veuillez réessayer.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Determine color based on score
  const getColor = () => {
    if (score >= 70) return 'from-emerald-500 to-emerald-400';
    if (score >= 40) return 'from-amber-500 to-amber-400';
    return 'from-red-500 to-red-400';
  };

  const getLabel = () => {
    if (score >= 70) return 'Fiable';
    if (score >= 40) return 'Douteux';
    return 'Non fiable';
  };

  return (
    <div className="my-6 p-4 bg-gray-900 rounded-lg border border-gray-800">
      <h3 className="text-sm font-semibold text-gray-300 mb-3">Thermomètre de Vérité</h3>
      
      {/* Score Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-gray-400">{getLabel()}</span>
          <span className="text-sm font-bold text-yellow-400">{score}%</span>
        </div>
        <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
          <div
            className={`h-full bg-gradient-to-r ${getColor()} transition-all duration-300`}
            style={{ width: `${Math.min(score, 100)}%` }}
          />
        </div>
      </div>

      {/* Vote Buttons */}
      <div className="flex gap-2 mb-3">
        <button
          onClick={() => handleVote('fiable')}
          disabled={loading}
          className={`flex-1 py-2 px-3 rounded text-xs font-medium transition-all ${
            userVote === 'fiable'
              ? 'bg-emerald-500 text-white scale-105'
              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          } disabled:opacity-50`}
        >
          ✅ Fiable
        </button>
        <button
          onClick={() => handleVote('douteux')}
          disabled={loading}
          className={`flex-1 py-2 px-3 rounded text-xs font-medium transition-all ${
            userVote === 'douteux'
              ? 'bg-amber-500 text-white scale-105'
              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          } disabled:opacity-50`}
        >
          ⚠️ Douteux
        </button>
        <button
          onClick={() => handleVote('faux')}
          disabled={loading}
          className={`flex-1 py-2 px-3 rounded text-xs font-medium transition-all ${
            userVote === 'faux'
              ? 'bg-red-500 text-white scale-105'
              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          } disabled:opacity-50`}
        >
          ❌ Faux
        </button>
      </div>

      {/* Vote Count */}
      <div className="text-xs text-gray-500 text-center">
        {votes} {votes === 1 ? 'vote' : 'votes'}
      </div>
    </div>
  );
};
