// #12 Thermomètre de Vérité — fiabilité d'un article, votée par les lecteurs.
// Purement présentationnel : les couleurs viennent des tokens de zone (aucune valeur en dur),
// et les icônes des `lucide-react` plutôt que des emoji.
'use client';
import React, { useState, useEffect } from 'react';
import { AlertTriangle, ShieldCheck, XCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { reliabilityAPI } from '@/lib/api';
import { cn } from '@/lib/utils';

interface ThermoVériteProps {
  articleId: number;
}

type VoteValue = 'fiable' | 'douteux' | 'faux';

const VOTES: { value: VoteValue; label: string; Icon: typeof ShieldCheck; fill: string }[] = [
  { value: 'fiable', label: 'Fiable', Icon: ShieldCheck, fill: 'bg-zone-place' },
  { value: 'douteux', label: 'Douteux', Icon: AlertTriangle, fill: 'bg-zone-forum' },
  { value: 'faux', label: 'Faux', Icon: XCircle, fill: 'bg-zone-pulse' },
];

export const ThermoVérite: React.FC<ThermoVériteProps> = ({ articleId }) => {
  const { user } = useAuth();
  const [score, setScore] = useState<number>(0);
  const [votes, setVotes] = useState<number>(0);
  const [userVote, setUserVote] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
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

  const handleVote = async (vote: VoteValue) => {
    if (!user) {
      window.location.assign('/auth/login');
      return;
    }

    setLoading(true);
    try {
      const data = await reliabilityAPI.vote(articleId, vote);
      setScore(data.score);
      setVotes(data.votes);
      setUserVote(data.userVote);
    } catch (error: unknown) {
      console.error('Error voting:', error);
      const message = error instanceof Error ? error.message : '';
      if (message && !message.includes('expirée')) {
        alert('Erreur lors du vote. Veuillez réessayer.');
      }
    } finally {
      setLoading(false);
    }
  };

  const current = VOTES.find((v) => v.value === userVote);
  const fill = current?.fill ?? (score >= 70 ? 'bg-zone-place' : score >= 40 ? 'bg-zone-forum' : 'bg-zone-pulse');
  const label = score >= 70 ? 'Fiable' : score >= 40 ? 'Douteux' : 'Non fiable';

  return (
    <div>
      <h3 className="text-h4 font-semibold text-ink">Thermomètre de Vérité</h3>

      {/* Jauge */}
      <div className="mt-4">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-[0.12em] text-ink-subtle">{label}</span>
          <span className="text-sm font-semibold tabular-nums text-ink">{score}%</span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
          <div
            className={cn('h-full rounded-full transition-[width] duration-500 ease-out', fill)}
            style={{ width: `${Math.min(Math.max(score, 0), 100)}%` }}
          />
        </div>
      </div>

      {/* Vote */}
      <div className="mt-5 flex gap-2">
        {VOTES.map(({ value, label: voteLabel, Icon }) => (
          <button
            key={value}
            type="button"
            onClick={() => handleVote(value)}
            disabled={loading}
            aria-pressed={userVote === value}
            className={cn(
              'inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-sm border px-3 text-xs font-medium',
              'transition-colors duration-150 ease-out',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
              'disabled:pointer-events-none disabled:opacity-45',
              userVote === value
                ? 'border-accent bg-surface-3 text-ink'
                : 'border-line text-ink-muted hover:border-line-strong hover:text-ink',
            )}
          >
            <Icon aria-hidden="true" className="size-3.5" />
            {voteLabel}
          </button>
        ))}
      </div>

      <p className="mt-3 text-center text-xs tabular-nums text-ink-subtle">
        {votes} {votes === 1 ? 'vote' : 'votes'}
      </p>
    </div>
  );
};
