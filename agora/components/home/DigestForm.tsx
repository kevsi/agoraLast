'use client';

import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { buttonStyles } from '@/components/ui/button-styles';
import { newsletterAPI } from '@/lib/api';

type DigestState = 'idle' | 'loading' | 'success' | 'already' | 'error';

/**
 * Widget « Reste informé » de l'accueil.
 *
 * Il passait pour un bouton mort (aucun `onClick`) alors que le pied de page,
 * lui, était branché sur la vraie API. Les deux appellent désormais le même
 * endpoint idempotent : `POST /newsletter`.
 *
 * Le bouton reste désactivé tant que le champ est vide : icône seule + rien au
 * clic se lisait comme une affordance morte (constaté au balayage Playwright).
 */
export function DigestForm() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<DigestState>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (state === 'loading') return;
    setState('loading');
    setErrorMessage('');
    try {
      const result = await newsletterAPI.subscribe(email);
      setState(result.status === 'already' ? 'already' : 'success');
      setEmail('');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Inscription impossible, réessaie.');
      setState('error');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-4">
      <div className="flex gap-2">
        <label htmlFor="digest-email" className="sr-only">
          Adresse e-mail
        </label>
        <input
          id="digest-email"
          type="email"
          placeholder="ton@email.com"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="h-11 min-w-0 flex-1 rounded-sm border border-line bg-surface-2 px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
        />
        <button
          type="submit"
          aria-label="S’abonner au digest"
          disabled={state === 'loading' || email.trim().length === 0}
          className={buttonStyles('primary', 'md', 'w-11 px-0')}
        >
          <ArrowRight aria-hidden="true" className="size-4" />
        </button>
      </div>
      <p aria-live="polite" className="mt-2 min-h-5 text-sm">
        {state === 'loading' && <span className="text-ink-subtle">Inscription…</span>}
        {state === 'success' && (
          <span className="text-ink-muted">Inscription enregistrée — vérifie ta boîte mail.</span>
        )}
        {state === 'already' && (
          <span className="text-ink-muted">Cet email était déjà inscrit.</span>
        )}
        {state === 'error' && (
          <span role="alert" className="text-zone-pulse">
            {errorMessage}
          </span>
        )}
      </p>
    </form>
  );
}
