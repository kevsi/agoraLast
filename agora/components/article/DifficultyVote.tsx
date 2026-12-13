'use client';
import React, { useState, useEffect } from 'react';
import { Circle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface DifficultyVoteProps {
  articleId: string;
}

/** Les trois niveaux portent une pastille du thème : `--place` pour le vert, `--accent` pour
 * l'ambre, `--pulse` pour le rouge (mêmes correspondances que `components/ui/Badge`). */
const DIFFICULTY_LEVELS = [
  { key: 'debutant', label: 'Débutant', desc: 'Facile à comprendre', tone: 'text-zone-place' },
  { key: 'intermediaire', label: 'Intermédiaire', desc: 'Niveau moyen', tone: 'text-accent' },
  { key: 'avance', label: 'Avancé', desc: 'Complexe', tone: 'text-zone-pulse' },
];

/** Réponse de `GET/POST /articles/:id/difficulty` (distribution par clé de niveau). */interface DifficultyState {
  level?: string;
  userVote?: string;
  distribution: Record<string, number>;
}

export const DifficultyVote: React.FC<DifficultyVoteProps> = ({ articleId }) => {
  const { isAuthenticated } = useAuth();
  const [difficulty, setDifficulty] = useState<DifficultyState | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`${API_URL}/articles/${articleId}/difficulty`);
        setDifficulty(response.data);
      } catch (error) {
        console.error('Error fetching difficulty:', error);
      }
    };
    fetchData();
  }, [articleId]);

  const handleVote = async (level: string) => {
    if (!isAuthenticated) {
      window.location.assign('/auth/login');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/articles/${articleId}/difficulty`, { level });
      setDifficulty(response.data);
    } catch (error) {
      console.error('Error voting:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!difficulty) return null;

  const currentLevel = DIFFICULTY_LEVELS.find(d => d.key === difficulty.level);

  const getTotalVotes = () => {
    return (difficulty.distribution.debutant || 0) + 
           (difficulty.distribution.intermediaire || 0) + 
           (difficulty.distribution.avance || 0);
  };

  return (
    <div className="my-4">
      {/* Current difficulty badge */}
      {currentLevel && (
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-3 py-1 text-sm font-medium text-ink-muted">
          <Circle
            aria-hidden="true"
            fill="currentColor"
            className={cn('size-2.5', currentLevel.tone)}
          />
          {currentLevel.label}
        </div>
      )}

      {/* Voting buttons */}
      <div className="flex flex-wrap gap-2">
        {DIFFICULTY_LEVELS.map((d) => (
          <button
            key={d.key}
            type="button"
            onClick={() => handleVote(d.key)}
            disabled={loading}
            aria-pressed={difficulty.userVote === d.key}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-sm border px-3 py-2 text-xs font-medium transition-colors duration-150',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-45',
              difficulty.userVote === d.key
                ? 'border-accent bg-accent/10 text-accent'
                : 'border-line bg-surface-2 text-ink-muted hover:border-line-strong hover:text-ink',
            )}
            title={d.desc}
          >
            <Circle aria-hidden="true" fill="currentColor" className={cn('size-2.5', d.tone)} />
            {d.label}
          </button>
        ))}
      </div>

      {/* Vote count */}
      {getTotalVotes() > 0 && (
        <div className="mt-2 text-xs text-ink-subtle">
          {getTotalVotes()} évaluation{getTotalVotes() > 1 ? 's' : ''}
        </div>
      )}
    </div>
  );
};
