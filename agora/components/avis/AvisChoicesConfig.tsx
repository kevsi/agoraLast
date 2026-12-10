'use client';

import React, { useState } from 'react';
import { avisAPI } from '@/lib/api';
import { cn } from '@/lib/utils';

interface AvisChoicesConfigProps {
  articleId: number;
  isAuthor: boolean;
  onClose?: () => void;
}

type Template = 'film' | 'produit' | 'opinion';
type Duration = '24h' | '48h' | '72h' | '7j';

type TemplateChoice = { label: string; emoji: string; color: string };

const DURATION_MAP: Record<Duration, number> = {
  '24h': 24 * 60 * 60 * 1000,
  '48h': 48 * 60 * 60 * 1000,
  '72h': 72 * 60 * 60 * 1000,
  '7j': 7 * 24 * 60 * 60 * 1000,
};

/**
 * L'API attend une chaîne `color` par choix (colonne NOT NULL) : on y envoie la classe de jauge
 * du design system plutôt qu'un hex, pour qu'aucune couleur hors thème ne circule ni ne soit
 * stockée. L'affichage de la jauge est de toute façon porté par les tokens (cf. `AvisChoices`).
 */
const CHOICE_BAR = 'bg-accent/20';

const TEMPLATES: Record<Template, TemplateChoice[]> = {
  film: [
    { label: "À voir", emoji: "🍿", color: CHOICE_BAR },
    { label: "Moyen", emoji: "😐", color: CHOICE_BAR },
    { label: "À éviter", emoji: "👎", color: CHOICE_BAR },
  ],
  produit: [
    { label: "Excellent", emoji: "⭐", color: CHOICE_BAR },
    { label: "Convenable", emoji: "👍", color: CHOICE_BAR },
    { label: "Décevant", emoji: "❌", color: CHOICE_BAR },
  ],
  opinion: [
    { label: "D'accord", emoji: "👍", color: CHOICE_BAR },
    { label: "Pas d'accord", emoji: "👎", color: CHOICE_BAR },
    { label: "Nuancé", emoji: "🤔", color: CHOICE_BAR },
    { label: "Sans opinion", emoji: "🤷", color: CHOICE_BAR },
  ],
};

const fieldClass =
  'w-full rounded-sm border border-line bg-surface-2 px-4 py-2 text-ink placeholder:text-ink-subtle transition-colors duration-150 focus:border-accent focus:outline-none';

const optionClass = (isSelected: boolean) =>
  cn(
    'rounded-sm border p-3 text-sm transition-colors duration-150',
    isSelected
      ? 'border-accent bg-accent/10 font-semibold text-accent'
      : 'border-line bg-surface-2 text-ink-muted hover:border-line-strong hover:text-ink',
  );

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
      const choices = TEMPLATES[template];

      await avisAPI.createChoices(articleId, {
        label,
        deadline: deadline.toISOString(),
        choices: choices.map((c) => ({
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

  return (
    <div className="space-y-6 rounded-lg border border-line bg-surface-1 p-6">
      <h3 className="text-h4 font-semibold text-ink">Activer les choix (Avis)</h3>

      {/* Question Label */}
      <div>
        <label htmlFor="avis-choices-label" className="mb-2 block text-sm font-semibold text-ink-muted">
          Question pour tes lecteurs
        </label>
        <input
          id="avis-choices-label"
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Ex: Que penses-tu de cet article?"
          maxLength={100}
          className={fieldClass}
        />
        <p className="mt-1 text-xs text-ink-subtle">{label.length}/100</p>
      </div>

      {/* Template Selection */}
      <div>
        <span className="mb-3 block text-sm font-semibold text-ink-muted">
          Modèle de sondage
        </span>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(TEMPLATES) as Template[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTemplate(t)}
              aria-pressed={template === t}
              className={optionClass(template === t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Duration Selection */}
      <div>
        <span className="mb-3 block text-sm font-semibold text-ink-muted">
          Durée du vote
        </span>
        <div className="grid grid-cols-4 gap-2">
          {(Object.keys(DURATION_MAP) as Duration[]).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDuration(d)}
              aria-pressed={duration === d}
              className={optionClass(duration === d)}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Preview */}
      <div>
        <span className="mb-3 block text-sm font-semibold text-ink-muted">
          Aperçu des choix
        </span>
        <div className="space-y-2">
          {TEMPLATES[template].map((choice, idx) => (
            <div
              key={idx}
              className="flex items-center gap-3 rounded-sm border border-line bg-surface-2 p-3"
            >
              <span aria-hidden="true" className="text-2xl">{choice.emoji}</span>
              <span className="font-medium text-ink-muted">{choice.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="rounded-sm border border-zone-pulse/30 bg-zone-pulse/10 p-3 text-sm text-zone-pulse"
        >
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-4">
        <button
          type="button"
          onClick={handleCreate}
          disabled={loading}
          className={cn(
            'flex-1 rounded-sm bg-accent px-4 py-2 font-semibold text-accent-ink transition-colors duration-150',
            'hover:bg-accent/90 disabled:pointer-events-none disabled:opacity-45',
          )}
        >
          {loading ? 'Création...' : 'Créer les choix'}
        </button>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-sm border border-line bg-surface-2 px-4 py-2 font-medium text-ink-muted transition-colors duration-150 hover:border-line-strong hover:text-ink"
          >
            Annuler
          </button>
        )}
      </div>
    </div>
  );
};

export default AvisChoicesConfig;
