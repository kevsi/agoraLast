'use client';
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';

interface DifficultyVoteProps {
  articleId: string;
}

const DIFFICULTY_LEVELS = [
  { key: 'debutant', label: '🟢 Débutant', desc: 'Facile à comprendre' },
  { key: 'intermediaire', label: '🟡 Intermédiaire', desc: 'Niveau moyen' },
  { key: 'avance', label: '🔴 Avancé', desc: 'Complexe' },
];

export const DifficultyVote: React.FC<DifficultyVoteProps> = ({ articleId }) => {
  const { isAuthenticated } = useAuth();
  const [difficulty, setDifficulty] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`/api/articles/${articleId}/difficulty`);
        setDifficulty(response.data);
      } catch (error) {
        console.error('Error fetching difficulty:', error);
      }
    };
    fetchData();
  }, [articleId]);

  const handleVote = async (level: string) => {
    if (!isAuthenticated) {
      window.location.href = '/auth/login';
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`/api/articles/${articleId}/difficulty`, { level });
      setDifficulty(response.data);
    } catch (error) {
      console.error('Error voting:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!difficulty) return null;

  const getLevelBadge = () => {
    if (!difficulty.level) return null;
    const item = DIFFICULTY_LEVELS.find(d => d.key === difficulty.level);
    return item?.label;
  };

  const getTotalVotes = () => {
    return (difficulty.distribution.debutant || 0) + 
           (difficulty.distribution.intermediaire || 0) + 
           (difficulty.distribution.avance || 0);
  };

  return (
    <div className="my-4">
      {/* Current difficulty badge */}
      {difficulty.level && (
        <div className="mb-3 inline-block px-3 py-1 bg-gray-800 rounded-full text-sm font-medium text-gray-200">
          {getLevelBadge()}
        </div>
      )}

      {/* Voting buttons */}
      <div className="flex flex-wrap gap-2">
        {DIFFICULTY_LEVELS.map((d) => (
          <button
            key={d.key}
            onClick={() => handleVote(d.key)}
            disabled={loading}
            className={`p-2 rounded transition-all ${
              difficulty.userVote === d.key
                ? 'ring-2 ring-yellow-400 bg-gray-700'
                : 'bg-gray-800 hover:bg-gray-700'
            } disabled:opacity-50`}
            title={d.desc}
          >
            <div className="text-xs font-medium text-gray-200">{d.label}</div>
          </button>
        ))}
      </div>

      {/* Vote count */}
      {getTotalVotes() > 0 && (
        <div className="mt-2 text-xs text-gray-500">
          {getTotalVotes()} évaluation{getTotalVotes() > 1 ? 's' : ''}
        </div>
      )}
    </div>
  );
};
