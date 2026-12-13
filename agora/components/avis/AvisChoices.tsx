'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Check } from 'lucide-react';
import { avisAPI } from '@/lib/api';
import { AvisChoicesResult } from '@/types/avis';
import { useAuth } from '@/context/AuthContext';
import { useAvisSocket } from '@/hooks/useContentSocket';
import { cn } from '@/lib/utils';

interface AvisChoicesProps {
  articleId: number;
  question?: string;
}

export const AvisChoices: React.FC<AvisChoicesProps> = ({ articleId, question = "Donne ton avis" }) => {
  const { isAuthenticated } = useAuth();
  const [data, setData] = useState<AvisChoicesResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<string>('');

  const loadChoices = useCallback(async () => {
    try {
      const response = await avisAPI.getChoices(articleId);
      setData(response);
    } catch (error) {
      console.error('Erreur chargement choices:', error);
    } finally {
      setLoading(false);
    }
  }, [articleId]);

  useEffect(() => {
    // `loadChoices` écrit `loading` : la microtâche évite un rendu synchrone dans le corps
    // de l'effet (règle react-hooks/set-state-in-effect).
    void Promise.resolve().then(() => loadChoices());
  }, [loadChoices]);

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
        <div className="h-8 w-1/3 animate-pulse rounded-sm bg-surface-2" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-sm bg-surface-2" />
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
        <h3 className="mb-2 text-h4 font-semibold text-ink">{question}</h3>
        <div className="flex items-center gap-3 text-sm text-ink-subtle">
          <span>{totalVotes} vote{totalVotes !== 1 ? 's' : ''}</span>
          {isExpired ? (
            <span className="font-semibold text-zone-pulse">Vote fermé</span>
          ) : (
            <span className="font-semibold tabular-nums text-accent">{timeRemaining}</span>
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
              className={cn(
                'group relative w-full overflow-hidden rounded-md border text-left transition-colors duration-200 ease-out',
                isUserChoice
                  ? 'border-accent bg-accent/10'
                  : 'border-line bg-surface-2',
                isExpired || hasVoted
                  ? 'cursor-default'
                  : 'cursor-pointer hover:border-line-strong',
              )}
            >
              {/* Jauge de résultat : teinte d'accent, la part relative vient de la largeur */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 left-0 bg-accent/20 transition-all duration-500 ease-out"
                style={{ width: `${percentage}%` }}
              />

              {/* Contenu */}
              <div className="relative z-10 flex items-center justify-between gap-4 p-4">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="text-2xl">{choice.emoji}</span>
                  <div>
                    <p className="font-semibold text-ink">{choice.label}</p>
                    {isUserChoice && (
                      <p className="mt-1 inline-flex items-center gap-1 text-xs text-accent">
                        <Check aria-hidden="true" className="size-3" />
                        Ton choix
                      </p>
                    )}
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-semibold tabular-nums text-ink">{choice.count}</p>
                  <p className="text-xs tabular-nums text-ink-subtle">{percentage.toFixed(1)}%</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {!isAuthenticated && (
        <div className="mt-6 rounded-md border border-line bg-surface-2 p-4 text-center">
          <p className="text-sm text-ink-muted">
            <a href="/auth/login" className="font-semibold text-accent transition-colors duration-150 hover:text-ink">
              Connecte-toi
            </a>
            {' '}pour voter
          </p>
        </div>
      )}

      {hasVoted && !isExpired && (
        <div className="mt-6 flex items-center justify-center gap-2 rounded-md border border-accent/30 bg-accent/10 p-4 text-sm font-semibold text-accent">
          <Check aria-hidden="true" className="size-4" />
          Tu as voté
        </div>
      )}
    </div>
  );
};

export default AvisChoices;
