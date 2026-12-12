import React from 'react';
import { Trophy } from 'lucide-react';
import { DebatCard } from '@/components/cards/DebatCard';
import { forumAPI } from '@/lib/api';
import { Debat } from '@/types/debat';

export const revalidate = 0; // listes de donnees : jamais prerender au build (gel constate 2026-12-12)

export default async function HallOfFameForumPage() {
  let debats: Debat[] = [];

  try {
    const res = (await forumAPI.getDebates()) as { data: Debat[]; meta: unknown };
    debats = res.data?.filter(d => d.category === 'hall-of-fame') || [];
  } catch (error) {
    console.error('Error fetching hall-of-fame debates:', error);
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
          <Trophy aria-hidden="true" className="size-8 text-accent" />
          Hall of Fame
        </h1>
        <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-ink-muted">
          Les meilleurs échanges du mois
        </p>
      </header>

      {debats.length === 0 ? (
        <div className="py-20 text-center">
          <Trophy aria-hidden="true" className="mx-auto size-8 text-ink-subtle" />
          <h2 className="mt-4 text-h4 font-semibold text-ink">Aucun échange en hall of fame</h2>
          <p className="mt-1 text-sm text-ink-muted">Crée du contenu pour être featured</p>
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
