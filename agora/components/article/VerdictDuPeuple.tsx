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

        data.forEach((vote) => {
          if (vote.voteType === 'up') pourCount++;
          else if (vote.voteType === 'down') contreCount++;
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

  const handleVote = async (direction: 'up' | 'down') => {
    if (!isAuthenticated) return;

    try {
      await votesAPI.vote({
        targetId: Number(articleId),
        targetType: 'article',
        voteType: direction,
      });

      if (direction === 'up') {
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
      <div>
        <h4 className="text-h4 font-semibold text-ink">Verdict du peuple</h4>
        <div className="mt-4 h-1.5 w-full animate-pulse rounded-full bg-surface-3" />
      </div>
    );
  }

  const total = pour + contre;
  const pourPercent = total === 0 ? 0 : Math.round((pour / total) * 100);
  const contrePercent = total === 0 ? 0 : 100 - pourPercent;

  return (
    <div>
      <h4 className="text-h4 font-semibold text-ink">Verdict du peuple</h4>

      {total === 0 ? (
        // Aucun vote : afficher « 0 % / 100 % » inventerait un résultat.
        <p className="mt-4 text-sm text-ink-muted">
          Aucun vote pour l&apos;instant.
        </p>
      ) : (
        <>
          {/* Barre pour / contre — les deux parts sont côte à côte, la barre ne ment pas */}
          <div className="mt-4 flex h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
            <div className="bg-zone-place transition-[width] duration-500 ease-out" style={{ width: `${pourPercent}%` }} />
            <div className="bg-zone-pulse transition-[width] duration-500 ease-out" style={{ width: `${contrePercent}%` }} />
          </div>

          <div className="mt-3 flex justify-between text-xs uppercase tracking-[0.1em] text-ink-muted">
            <span className="tabular-nums">Pour · {pourPercent}% ({pour})</span>
            <span className="tabular-nums">Contre · {contrePercent}% ({contre})</span>
          </div>
        </>
      )}

      {isAuthenticated && !userVote && (
        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={() => handleVote('up')}
            className="inline-flex h-9 flex-1 items-center justify-center rounded-sm border border-line px-3 text-xs font-medium text-ink-muted transition-colors duration-150 ease-out hover:border-line-strong hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Pour
          </button>
          <button
            type="button"
            onClick={() => handleVote('down')}
            className="inline-flex h-9 flex-1 items-center justify-center rounded-sm border border-line px-3 text-xs font-medium text-ink-muted transition-colors duration-150 ease-out hover:border-line-strong hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Contre
          </button>
        </div>
      )}

      {userVote && (
        <p className="mt-5 text-sm text-ink-muted">
          Vous avez voté {userVote === 'pour' ? 'pour' : 'contre'}.
        </p>
      )}

      {!isAuthenticated && (
        <p className="mt-5 text-sm text-ink-subtle">Connectez-vous pour voter.</p>
      )}
    </div>
  );
};

export default VerdictDuPeuple;
