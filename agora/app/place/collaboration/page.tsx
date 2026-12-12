import React from 'react';
import { Inbox } from 'lucide-react';
import { AnnonceCard } from '@/components/cards/AnnonceCard';
import { annoncesAPI } from '@/lib/api';
import { Annonce } from '@/types/annonce';

export const revalidate = 0; // donnees vivantes : pas de prerender gelee (audit 2026-12-12)

export default async function CollaborationPage() {
  let annonces: Annonce[] = [];
  
  try {
    const res = await annoncesAPI.getAll() as { data: Annonce[]; meta: unknown };
    annonces = res.data?.filter(a => a.category === 'collaboration') || [];
  } catch (error) {
    console.error('Error fetching collaboration annonces:', error);
  }

  return (
    <div className="space-y-8">
      <header>
        <div className="mb-3 flex items-center gap-2.5">
          <span aria-hidden="true" className="h-px w-6 bg-accent" />
          <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-accent">
            Place
          </span>
        </div>
        <h1 className="text-h1 font-semibold leading-[1.1] text-ink">Collaboration</h1>
        <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-ink-muted">
          Projets et partenariats
        </p>
      </header>

      {annonces.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-md border border-line bg-surface-1 px-6 py-16 text-center">
          <Inbox aria-hidden="true" className="size-7 text-ink-subtle" />
          <h2 className="mt-4 text-h4 font-semibold text-ink">Aucune annonce de collaboration</h2>
          <p className="mt-1 text-sm text-ink-muted">Sois le premier à publier</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {annonces.map((a) => (
            <AnnonceCard key={a.id} {...a} id={a.id.toString()} />
          ))}
        </div>
      )}
    </div>
  );
}
