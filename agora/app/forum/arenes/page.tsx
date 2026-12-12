import React from 'react';
import Link from 'next/link';
import { Flame, ListChecks, Swords } from 'lucide-react';
import { ArenaCard } from '@/components/cards/ArenaCard';
import { Badge } from '@/components/ui/Badge';
import { buttonStyles } from '@/components/ui/button-styles';
import { forumAPI } from '@/lib/api';
import type { Debat } from '@/types/debat';

/**
 * `ArenaCard` attend une arène : les champs manquants sont désormais
 * **dérivés des colonnes réelles** de la table `debates` (mesurés au curl
 * 2026-12-12) — plus aucune valeur simulée :
 * - `pourPercent` = pour / (pour + contre), 50 % neutre sans vote ;
 * - `votesCount` = pour + contre ;
 * - `isActive` = status === 'open' ;
 * - `endTime` = closed_at (null tant que le débat est ouvert) ;
 * - `participants` = votes exprimés (1 vote = 1 participant, proxy documenté).
 */
type ArenaDebat = Debat & {
  pourPercent: number;
  isActive: boolean;
  endTime?: string;
  participants: number;
  votesCount: number;
};

const toArena = (debat: Debat): ArenaDebat => {
  const pour = debat.pourCount ?? 0;
  const contre = debat.contreCount ?? 0;
  const votes = pour + contre;
  return {
    ...debat,
    pourPercent: votes > 0 ? Math.round((pour / votes) * 100) : 50,
    isActive: debat.status === 'open',
    endTime: debat.closedAt ?? undefined,
    participants: votes,
    votesCount: votes,
  };
};

interface ArenesPageProps {
  searchParams: Promise<{ state?: string }>;
}

export const revalidate = 0; // listes de donnees : jamais prerender au build (gel constate 2026-12-12)

export default async function ArenesPage({ searchParams }: ArenesPageProps) {
  const { state } = await searchParams;

  let debats: ArenaDebat[] = [];

  try {
    // limit 50 : les arènes sont les débats les plus anciens, hors de la
    // page 1 par défaut (10) — mesuré 2026-12-12.
    const res = (await forumAPI.getDebates({ page: 1, limit: 50 })) as {
      data: Debat[];
      meta: unknown;
    };
    debats = (res.data ?? [])
      .filter((d) => d.category === 'arenes')
      .map(toArena);
  } catch (error) {
    console.error('Error fetching arenes debates:', error);
  }

  const actives = debats.filter((d) => d.isActive);
  const terminees = debats.filter((d) => !d.isActive);
  const votesTotaux = debats.reduce((sum, d) => sum + (d.votesCount || 0), 0);

  // Filtre serveur par état (?state=actifs|terminees)
  const shown =
    state === 'actifs' ? actives : state === 'terminees' ? terminees : debats;

  const chip = (key: string, label: string) =>
    state === key || (!state && key === 'all')
      ? buttonStyles('primary', 'md')
      : buttonStyles('secondary', 'md');

  return (
    <div className="space-y-10">
      {/* En-tête */}
      <header className="border-b border-line pb-8">
        <div className="mb-3 flex items-center gap-2.5">
          <span aria-hidden="true" className="h-px w-6 bg-accent" />
          <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-accent">
            Forum
          </span>
        </div>

        <h1 className="flex items-center gap-3 text-h1 font-semibold leading-[1.1] text-ink">
          <Swords aria-hidden="true" className="size-8 text-accent" />
          Arènes
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-ink-muted">
          Débats structurés Pour vs Contre • Votez et défendez votre position
        </p>

        {/* Statistiques — compteurs réels de la base */}
        <div className="mt-6 flex flex-wrap items-center gap-6 text-sm text-ink-muted">
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 rounded-full bg-zone-place" />
            <span className="font-semibold tabular-nums text-ink">{actives.length}</span> combats en
            cours
          </span>
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 rounded-full bg-zone-savoir" />
            <span className="font-semibold tabular-nums text-ink">{debats.length}</span> arènes
            totales
          </span>
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 rounded-full bg-zone-avis" />
            <span className="font-semibold tabular-nums text-ink">{votesTotaux}</span> votes totaux
          </span>
        </div>

        {/* Filtres par état — liens serveur (?state=…) */}
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            prefetch={false}
            href="/forum/arenes" className={chip('all', 'Tout afficher')}>
            Tout afficher
          </Link>
          <Link
            prefetch={false}
            href="/forum/arenes?state=actifs" className={chip('actifs', 'Actifs uniquement')}>
            Actifs uniquement
          </Link>
          <Link
            prefetch={false}
                        href="/forum/arenes?state=terminees"
            className={chip('terminees', 'Terminés')}
          >
            Terminés
          </Link>
        </div>
      </header>

      {shown.length === 0 ? (
        <div className="py-20 text-center">
          <Swords aria-hidden="true" className="mx-auto size-8 text-ink-subtle" />
          <h2 className="mt-4 text-h4 font-semibold text-ink">
            {debats.length === 0 ? 'Aucun débat en arène' : 'Aucune arène dans cet état'}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            {debats.length === 0
              ? 'Les sujets sélectionnés depuis le Chaos Board arrivent ici.'
              : 'Change de filtre pour voir les autres arènes.'}
          </p>
          <Link
            prefetch={false}
            href="/auth/register" className={buttonStyles('primary', 'md', 'mt-6')}>
            Rejoindre la communauté
          </Link>
        </div>
      ) : (
        <div className="space-y-10">
          {shown.filter((d) => d.isActive).length > 0 ? (
            <section>
              <div className="mb-6 flex items-center gap-2.5">
                <Flame aria-hidden="true" className="size-5 text-accent" />
                <h2 className="text-h3 font-semibold text-ink">Combats en cours</h2>
                <Badge color="red">{shown.filter((d) => d.isActive).length}</Badge>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                {shown
                  .filter((d) => d.isActive)
                  .map((debat) => (
                    <ArenaCard key={debat.id} {...debat} />
                  ))}
              </div>
            </section>
          ) : null}

          {shown.filter((d) => !d.isActive).length > 0 ? (
            <section>
              <div className="mb-6 flex items-center gap-2.5">
                <ListChecks aria-hidden="true" className="size-5 text-accent" />
                <h2 className="text-h3 font-semibold text-ink">Résultats terminés</h2>
                <Badge color="gray">{shown.filter((d) => !d.isActive).length}</Badge>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                {shown
                  .filter((d) => !d.isActive)
                  .map((debat) => (
                    <ArenaCard key={debat.id} {...debat} />
                  ))}
              </div>
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}
