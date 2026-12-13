'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Flame, Loader2 } from 'lucide-react';
import { forumAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { buttonStyles } from '@/components/ui/button-styles';

/**
 * CTA « Proposer un sujet chaotique » + formulaire inline pour les membres
 * connectés. Avant ce composant, le CTA renvoyait tout le monde vers
 * /auth/register — y compris les membres déjà connectés (remontée du
 * 2026-12-12) : la création de proposition n'existait nulle part.
 *
 * Invité -> lien vers /auth/login (un vrai formulaire existe derrière).
 * Connecté -> le CTA déplie le formulaire, POST /forum/debates avec
 * category 'chaos-board', puis router.refresh() pour recharger la liste
 * serveur.
 */
export const ProposeChaosForm: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!isAuthenticated) {
    return (
      <Link href="/auth/login" className={buttonStyles('primary', 'lg')}>
        <Flame aria-hidden="true" className="size-4" />
        Proposer un sujet chaotique
      </Link>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    if (title.trim().length < 8) {
      setError('Le titre doit contenir au moins 8 caractères.');
      return;
    }
    setLoading(true);
    try {
      await forumAPI.createDebate({
        title: title.trim(),
        description: description.trim() || undefined,
        category: 'chaos-board',
      } as Parameters<typeof forumAPI.createDebate>[0]);
      setSuccess(true);
      setOpen(false);
      setTitle('');
      setDescription('');
      // La liste est rendue côté serveur : refresh pour l'inclure.
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'La proposition a échoué, réessaie.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          setSuccess(false);
        }}
        aria-expanded={open}
        className={buttonStyles('primary', 'lg')}
      >
        <Flame aria-hidden="true" className="size-4" />
        Proposer un sujet chaotique
      </button>

      {success && !open && (
        <p aria-live="polite" className="text-sm text-ink-muted">
          Sujet proposé — il apparaît dans la liste ci-dessous.
        </p>
      )}

      {open && (
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-xl rounded-md border border-line bg-surface-1 p-5 text-left"
        >
          <label htmlFor="chaos-title" className="block text-sm font-semibold text-ink">
            Ton sujet chaotique
          </label>
          <input
            id="chaos-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            minLength={8}
            maxLength={255}
            placeholder="Ex. : Faut-il interdire les agendas à pile ?"
            className="mt-2 h-11 w-full rounded-sm border border-line bg-surface-2 px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
          />

          <label htmlFor="chaos-description" className="mt-4 block text-sm font-semibold text-ink">
            {"Pourquoi c'est chaotique"}{" "}
            <span className="font-normal text-ink-subtle">(facultatif)</span>
          </label>
          <textarea
            id="chaos-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            maxLength={1000}
            placeholder="Défends ta proposition en quelques lignes…"
            className="mt-2 w-full resize-none rounded-sm border border-line bg-surface-2 p-3 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
          />

          {error && (
            <p role="alert" className="mt-3 text-sm text-zone-pulse">
              {error}
            </p>
          )}

          <div className="mt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className={buttonStyles('secondary', 'md')}
            >
              Annuler
            </button>
            <button type="submit" disabled={loading} className={buttonStyles('primary', 'md')}>
              {loading ? (
                <>
                  <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                  Envoi…
                </>
              ) : (
                <>
                  <Flame aria-hidden="true" className="size-4" />
                  Publier la proposition
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default ProposeChaosForm;
