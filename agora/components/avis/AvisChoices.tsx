'use client';

import React, { useState, useEffect } from 'react';
import { avisAPI } from '@/lib/api';
import { AvisChoicesResult } from '@/types/avis';
import { useAuth } from '@/context/AuthContext';
import { useAvisSocket } from '@/hooks/useContentSocket';

interface AvisChoicesProps {
  articleId: number;
  question?: string;
}

export const AvisChoices: React.FC<AvisChoicesProps> = ({ articleId, question = "Donne ton avis" }) => {
  const { user, isAuthenticated } = useAuth();
  const [data, setData] = useState<AvisChoicesResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<string>('');

  useEffect(() => {
    loadChoices();
  }, [articleId]);

  // Socket.io real-time vote updates
  useAvisSocket({
    articleId,
    onVoteUpdate: (results) => {
      setData(results);
    },
  });

  useEffect(() => {
    if (!data || data.isExpired) return;

    const updateTimer = () => {
      const now = new Date();
      const deadline = new Date(data.choices[0].deadline || 0);
      const remaining = deadline.getTime() - now.getTime();

      if (remaining <= 0) {
        setTimeRemaining('Vote fermé');
        setData({ ...data, isExpired: true });
        return;
      }

      const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
      const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((remaining % (1000 * 60)) / 1000);

      if (days > 0) {
        setTimeRemaining(`${days}j ${hours}h ${minutes}min`);
      } else if (hours > 0) {
        setTimeRemaining(`${hours}h ${minutes}min ${seconds}s`);
      } else {
        setTimeRemaining(`${minutes}min ${seconds}s`);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [data]);

  const loadChoices = async () => {
    setLoading(true);
    try {
      const response = await avisAPI.getChoices(articleId);
      setData(response);
    } catch (error) {
      console.error('Erreur chargement choices:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (choiceId: number) => {
    if (!isAuthenticated) {
      alert('Connecte-toi pour voter');
      return;
    }

    if (data?.isExpired) {
      alert('Le vote est fermé');
      return;
    }

    if (data?.userVote) {
      alert('Tu as déjà voté');
      return;
    }

    setVoting(true);
    try {
      const response = await avisAPI.vote(articleId, choiceId);
      setData(response);
    } catch (error) {
      console.error('Erreur vote:', error);
      alert('Erreur lors du vote');
    } finally {
      setVoting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-gray-700 rounded animate-pulse w-1/3"></div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-gray-700 rounded animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!data || data.choices.length === 0) {
    return null;
  }

  const totalVotes = data.totalVotes || 0;
  const hasVoted = !!data.userVote;
  const isExpired = data.isExpired || timeRemaining === 'Vote fermé';

  return (
    <div className="w-full">
      <div className="mb-6">
        <h3 className="text-xl font-bold text-white mb-2">{question}</h3>
        <div className="flex items-center gap-3 text-sm text-gray-400">
          <span>{totalVotes} vote{totalVotes !== 1 ? 's' : ''}</span>
          {isExpired ? (
            <span className="text-red-400 font-semibold">Vote fermé</span>
          ) : (
            <span className="text-yellow-400 font-semibold animate-pulse">{timeRemaining}</span>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {data.choices.map((choice) => {
          const percentage = totalVotes > 0 ? (choice.count / totalVotes) * 100 : 0;
          const isUserChoice = data.userVote?.id === choice.id;

          return (
            <button
              key={choice.id}
              onClick={() => handleVote(choice.id)}
              disabled={voting || isExpired || hasVoted}
              className={`w-full relative group overflow-hidden rounded-lg transition-all duration-200 ${
                isExpired || hasVoted
                  ? 'cursor-default opacity-75'
                  : 'hover:scale-105 active:scale-95 cursor-pointer'
              }`}
            >
              {/* Background bar */}
              <div
                className={`absolute inset-0 transition-all duration-500 ${
                  choice.color || 'bg-gray-700'
                }`}
                style={{ width: `${percentage}%` }}
              />

              {/* Content */}
              <div className="relative z-10 p-4 text-left flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{choice.emoji}</span>
                  <div>
                    <p className="font-semibold text-white">{choice.label}</p>
                    {isUserChoice && (
                      <p className="text-xs text-yellow-400 mt-1">✓ Ton choix</p>
                    )}
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-bold text-white">{choice.count}</p>
                  <p className="text-xs text-gray-300">{percentage.toFixed(1)}%</p>
                </div>
              </div>

              {/* Border */}
              <div
                className={`absolute inset-0 rounded-lg border-2 transition-all duration-200 ${
                  isUserChoice
                    ? 'border-yellow-400 shadow-lg shadow-yellow-400/30'
                    : 'border-transparent group-hover:border-gray-500'
                }`}
              />
            </button>
          );
        })}
      </div>

      {!isAuthenticated && (
        <div className="mt-6 p-4 bg-gray-900/50 rounded-lg text-center">
          <p className="text-gray-300">
            <a href="/auth/login" className="text-yellow-400 hover:underline font-semibold">
              Connecte-toi
            </a>
            {' '}pour voter
          </p>
        </div>
      )}

      {hasVoted && !isExpired && (
        <div className="mt-6 p-4 bg-emerald-900/30 rounded-lg border border-emerald-500/30">
          <p className="text-emerald-200 text-center font-semibold">✓ Tu as voté</p>
        </div>
      )}
    </div>
  );
};

export default AvisChoices;
