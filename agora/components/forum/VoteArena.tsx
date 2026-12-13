'use client';

import { useCallback, useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { votesAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { buttonStyles } from '@/components/ui/button-styles';
import type { Vote } from '@/types/vote';

/**
 * Arène Pour/Contre d'un débat. Composant client car les boutons doivent
 * appeler l'API : les boutons d'origine étaient décoratifs (aucun onClick,
 * aucun câblage — constat d'audit du 2026-12-11).
 *
 * Les compteurs viennent du rendu serveur (props initiaux) puis sont
 * resynchronisés sur `GET /votes/target/:id/:type` à l'ouverture de session
 * et après chaque vote, pour rester autoritaires (gestion du re-vote côté API).
 */
interface VoteArenaProps {
  debateId: number;
  initialPour: number;
  initialContre: number;
}

const VOTE_TARGET_TYPE = 'debat';

export default function VoteArena({ debateId, initialPour, initialContre }: VoteArenaProps) {
  const { isAuthenticated, user } = useAuth();
  const router = useRouter();
  const [pourCount, setPourCount] = useState(initialPour);
  const [contreCount, setContreCount] = useState(initialContre);
  const [myVote, setMyVote] = useState<'up' | 'down' | null>(null);
  const [pending, setPending] = useState<'up' | 'down' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const totalVotes = pourCount + contreCount;
  const pourPercent = totalVotes > 0 ? (pourCount / totalVotes) * 100 : 50;
  const contrePercent = totalVotes > 0 ? (contreCount / totalVotes) * 100 : 50;

  /** Recalcule compteurs + mon vote depuis la liste autoritaire de l'API. */
  const syncFromApi = useCallback(async () => {
    try {
      const votes = (await votesAPI.getByTarget(String(debateId), VOTE_TARGET_TYPE)) as Vote[];
      const list = Array.isArray(votes) ? votes : [];
      setPourCount(list.filter((v) => v.voteType === 'up').length);
      setContreCount(list.filter((v) => v.voteType === 'down').length);
      setMyVote(
        user ? list.find((v) => v.userId === user.id)?.voteType ?? null : null,
      );
      setError(null);
    } catch {
      // Lecture non bloquante : on garde les compteurs du rendu serveur.
    }
  }, [debateId, user]);

  useEffect(() => {
    // `syncFromApi` écrit les compteurs : la microtâche évite un rendu synchrone dans le
    // corps de l'effet (règle react-hooks/set-state-in-effect).
    if (isAuthenticated) void Promise.resolve().then(() => syncFromApi());
  }, [isAuthenticated, syncFromApi]);

  const handleVote = async (direction: 'up' | 'down') => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }
    if (pending) return;
    setPending(direction);
    setError(null);
    try {
      await votesAPI.vote({ targetId: debateId, targetType: VOTE_TARGET_TYPE, voteType: direction });
      await syncFromApi();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Le vote a échoué, réessaie.');
    } finally {
      setPending(null);
    }
  };

  const voteButtonLabel = (direction: 'up' | 'down') => {
    if (pending === direction) return 'Vote en cours…';
    if (myVote === direction) return direction === 'up' ? 'Tu as voté POUR' : 'Tu as voté CONTRE';
    return direction === 'up' ? 'Voter POUR' : 'Voter CONTRE';
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-md border border-line lg:flex-row">
      {/* Pour */}
      <section className="flex flex-1 flex-col gap-6 border-t-2 border-t-zone-place bg-zone-place/10 p-6">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-zone-place/15 text-zone-place"
          >
            <Check className="size-5" />
          </span>
          <h2 className="text-h2 font-semibold leading-none text-zone-place">POUR</h2>
          <span className="ml-auto text-h3 font-semibold tabular-nums text-zone-place">
            {pourCount}
          </span>
        </div>
        <div className="flex-1 rounded-md border border-line bg-surface-1 p-6">
          <p className="text-sm leading-relaxed text-ink-muted">
            Arguments en faveur de cette proposition. Les participants pour cette thèse
            développent leurs idées ici.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleVote('up')}
          disabled={pending !== null}
          aria-pressed={myVote === 'up'}
          className={buttonStyles('primary', 'lg', 'w-full')}
        >
          {voteButtonLabel('up')}
        </button>
      </section>

      {/* Barre de votes centrale */}
      <div className="flex flex-col items-center justify-center gap-4 bg-surface-2 p-4 lg:w-24 lg:border-x lg:border-x-line">
        <span className="text-[0.6875rem] font-semibold tracking-[0.18em] text-ink-subtle">
          VOTES
        </span>
        <div className="relative h-40 w-6 overflow-hidden rounded-full bg-surface-3 lg:h-auto lg:flex-1">
          <div
            className="absolute inset-x-0 bottom-0 bg-zone-place transition-all duration-500 ease-out"
            style={{ height: `${pourPercent}%` }}
          />
          <div
            className="absolute inset-x-0 top-0 bg-zone-pulse transition-all duration-500 ease-out"
            style={{ height: `${contrePercent}%` }}
          />
        </div>
        <span className="text-xs font-semibold tabular-nums text-ink-muted">
          {totalVotes} votes
        </span>
        {error && (
          <p role="alert" className="max-w-24 text-center text-[0.625rem] leading-tight text-zone-pulse">
            {error}
          </p>
        )}
      </div>

      {/* Contre */}
      <section className="flex flex-1 flex-col gap-6 border-t-2 border-t-zone-pulse bg-zone-pulse/10 p-6">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-zone-pulse/15 text-zone-pulse"
          >
            <X className="size-5" />
          </span>
          <h2 className="text-h2 font-semibold leading-none text-zone-pulse">CONTRE</h2>
          <span className="ml-auto text-h3 font-semibold tabular-nums text-zone-pulse">
            {contreCount}
          </span>
        </div>
        <div className="flex-1 rounded-md border border-line bg-surface-1 p-6">
          <p className="text-sm leading-relaxed text-ink-muted">
            Arguments contre cette proposition. Les opposants développent leurs contre-arguments
            ici.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleVote('down')}
          disabled={pending !== null}
          aria-pressed={myVote === 'down'}
          className={buttonStyles('primary', 'lg', 'w-full')}
        >
          {voteButtonLabel('down')}
        </button>
      </section>
    </div>
  );
}
