'use client';

import React, { useState } from 'react';
import { avisAPI } from '@/lib/api';

interface AvisChoicesConfigProps {
  articleId: number;
  isAuthor: boolean;
  onClose?: () => void;
}

type Template = 'film' | 'produit' | 'opinion';
type Duration = '24h' | '48h' | '72h' | '7j';

const DURATION_MAP: Record<Duration, number> = {
  '24h': 24 * 60 * 60 * 1000,
  '48h': 48 * 60 * 60 * 1000,
  '72h': 72 * 60 * 60 * 1000,
  '7j': 7 * 24 * 60 * 60 * 1000,
};

const TEMPLATES = {
  film: [
    { label: "À voir", emoji: "🍿", color: "#FF6B6B" },
    { label: "Moyen", emoji: "😐", color: "#FFD93D" },
    { label: "À éviter", emoji: "👎", color: "#6BCB77" },
  ],
  produit: [
    { label: "Excellent", emoji: "⭐", color: "#4ECDC4" },
    { label: "Convenable", emoji: "👍", color: "#FFE66D" },
    { label: "Décevant", emoji: "❌", color: "#FF6B6B" },
  ],
  opinion: [
    { label: "D'accord", emoji: "👍", color: "#51CF66" },
    { label: "Pas d'accord", emoji: "👎", color: "#FF6B6B" },
    { label: "Nuancé", emoji: "🤔", color: "#FFD93D" },
    { label: "Sans opinion", emoji: "🤷", color: "#95A5A6" },
  ],
};

export const AvisChoicesConfig: React.FC<AvisChoicesConfigProps> = ({
  articleId,
  isAuthor,
  onClose,
}) => {
  const [template, setTemplate] = useState<Template>('opinion');
  const [duration, setDuration] = useState<Duration>('72h');
  const [label, setLabel] = useState('Donne ton avis');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isAuthor) return null;

  const handleCreate = async () => {
    setLoading(true);
    setError('');

    try {
      const deadline = new Date(Date.now() + DURATION_MAP[duration]);
      const choices = TEMPLATES[template] as Array<{ label: string; emoji: string; color: string }>;

      await avisAPI.createChoices(articleId, {
        label,
        deadline: deadline.toISOString(),
        choices: choices.map((c: any) => ({
          label: c.label,
          emoji: c.emoji,
          color: c.color,
        })),
      });

      setError('');
      onClose?.();
    } catch (err) {
      setError('Erreur lors de la création des choix');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const selectedTemplate = TEMPLATES[template];

  return (
    <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-6 space-y-6">
      <h3 className="text-xl font-bold text-white">Activer les choix (Avis)</h3>

      {/* Question Label */}
      <div>
        <label className="block text-sm font-semibold text-gray-300 mb-2">
          Question pour tes lecteurs
        </label>
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Ex: Que penses-tu de cet article?"
          maxLength={100}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-yellow-400 transition-colors"
        />
        <p className="text-xs text-gray-400 mt-1">{label.length}/100</p>
      </div>

      {/* Template Selection */}
      <div>
        <label className="block text-sm font-semibold text-gray-300 mb-3">
          Modèle de sondage
        </label>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(TEMPLATES) as Template[]).map((t) => (
            <button
              key={t}
              onClick={() => setTemplate(t)}
              className={`p-3 rounded-lg transition-all ${
                template === t
                  ? 'bg-yellow-400 text-gray-950 font-bold'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Duration Selection */}
      <div>
        <label className="block text-sm font-semibold text-gray-300 mb-3">
          Durée du vote
        </label>
        <div className="grid grid-cols-4 gap-2">
          {(Object.keys(DURATION_MAP) as Duration[]).map((d) => (
            <button
              key={d}
              onClick={() => setDuration(d)}
              className={`p-2 rounded-lg transition-all text-sm ${
                duration === d
                  ? 'bg-yellow-400 text-gray-950 font-bold'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Preview */}
      <div>
        <label className="block text-sm font-semibold text-gray-300 mb-3">
          Aperçu des choix
        </label>
        <div className="space-y-2">
          {(TEMPLATES[template] as Array<{ label: string; emoji: string; color: string }>).map((choice: any, idx: number) => (
            <div
              key={idx}
              className="bg-gray-800 rounded-lg p-3 flex items-center gap-3 border border-gray-700"
            >
              <span className="text-2xl">{choice.emoji}</span>
              <span className="text-gray-300 font-medium">{choice.label}</span>
              <div
                className="w-4 h-4 rounded-full ml-auto border border-gray-600"
                style={{ backgroundColor: choice.color }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-900/30 border border-red-500/50 rounded-lg p-3 text-red-300 text-sm">
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-4">
        <button
          onClick={handleCreate}
          disabled={loading}
          className="flex-1 bg-yellow-400 hover:not-disabled:bg-yellow-300 disabled:opacity-50 text-gray-950 font-bold py-2 px-4 rounded-lg transition-all hover:not-disabled:translate-y-[-1px]"
        >
          {loading ? 'Création...' : 'Créer les choix'}
        </button>
        {onClose && (
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 font-medium rounded-lg transition-colors"
          >
            Annuler
          </button>
        )}
      </div>
    </div>
  );
};

export default AvisChoicesConfig;
