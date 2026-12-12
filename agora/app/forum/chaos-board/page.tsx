import React from 'react';
import { Lightbulb } from 'lucide-react';
import { DebatCard } from '@/components/cards/DebatCard';
import { forumAPI } from '@/lib/api';
import { Debat } from '@/types/debat';

export const revalidate = 0; // listes de donnees : jamais prerender au build (gel constate 2026-12-12)

export default async function ChaosBoard() {
  let debats: Debat[] = [];

  try {
    const res = (await forumAPI.getDebates()) as { data: Debat[]; meta: unknown };
    debats = res.data?.filter(d => d.category === 'chaos-board') || [];
  } catch (error) {
    console.error('Error fetching chaos-board debates:', error);
  }

  return (
    <div className="space-y-8">
      <header className="border-b border-line pb-6">
        <div className="mb-3 flex items-center gap-2.5">
          <span aria-hidden="true" className="h-px w-6 bg-accent" />
          <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-accent">
            Forum
          </span>
        </div>
        <h1 className="flex items-center gap-3 text-h1 font-semibold leading-[1.1] text-ink">
          <Lightbulb aria-hidden="true" className="size-8 text-accent" />
          Chaos Board
        </h1>
        <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-ink-muted">
          Propose le prochain sujet à traiter
        </p>
      </header>

      {debats.length === 0 ? (
        <div className="py-20 text-center">
          <Lightbulb aria-hidden="true" className="mx-auto size-8 text-ink-subtle" />
          <h2 className="mt-4 text-h4 font-semibold text-ink">Aucun sujet proposé</h2>
          <p className="mt-1 text-sm text-ink-muted">Propose ton premier sujet</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {debats.map(d => (
            <DebatCard key={d.id} {...d} />
          ))}
        </div>
      )}
    </div>
  );
}
