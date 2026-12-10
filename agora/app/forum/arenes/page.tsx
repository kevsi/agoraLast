import React from 'react';
import { Flame, ListChecks, Swords } from 'lucide-react';
import { ArenaCard } from '@/components/cards/ArenaCard';
import { Badge } from '@/components/ui/Badge';
import { buttonStyles } from '@/components/ui/button-styles';
import { forumAPI } from '@/lib/api';
import { Debat } from '@/types/debat';

/**
 * `ArenaCard` attend une arène, l'API ne renvoie que des débats : les champs propres à une
 * arène (`pourPercent`, `participants`, `votesCount`, `endTime`) restent **simulés** ici,
 * exactement comme avant (voir le rapport : ces valeurs n'existent pas côté API).
 */
type ArenaDebat = Debat & {
  pourPercent: number;
  isActive: boolean;
  endTime?: string;
  participants: number;
  votesCount: number;
};

export default async function ArenesPage() {
  let debats: ArenaDebat[] = [];

  try {
    const res = (await forumAPI.getDebates()) as { data: Debat[]; meta: unknown };
    debats =
      res.data
        ?.filter(d => d.category === 'arenes')
        .map(
          (debat, index): ArenaDebat => ({
            ...debat,
            pourPercent: 45 + Math.random() * 20, // Simulation de votes
            isActive: index < 2, // Les 2 premiers sont actifs
            endTime:
              index < 2
                ? new Date(Date.now() + Math.random() * 3600000 * 24).toISOString()
                : undefined,
            participants: Math.floor(Math.random() * 100) + 10,
            votesCount: Math.floor(Math.random() * 500) + 50,
          }),
        ) || [];
  } catch (error) {
    console.error('Error fetching arenes debates:', error);
  }

  const actives = debats.filter(d => d.isActive);
  const terminees = debats.filter(d => !d.isActive);
  const votesTotaux = debats.reduce((sum, d) => sum + (d.votesCount || 0), 0);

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

        {/* Statistiques */}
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

        {/* Filtres (affichage seul : aucun filtrage n'est branché, comportement inchangé) */}
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button type="button" className={buttonStyles('primary', 'md')}>
            Tout afficher
          </button>
          <button type="button" className={buttonStyles('secondary', 'md')}>
            Actifs uniquement
          </button>
          <button type="button" className={buttonStyles('secondary', 'md')}>
            Terminés
          </button>
        </div>
      </header>

      {debats.length === 0 ? (
        <div className="py-20 text-center">
          <Swords aria-hidden="true" className="mx-auto size-8 text-ink-subtle" />
          <h2 className="mt-4 text-h4 font-semibold text-ink">Aucun débat en arène</h2>
          <p className="mt-1 text-sm text-ink-muted">Lance le premier combat Pour/Contre</p>
          <button type="button" className={buttonStyles('primary', 'md', 'mt-6')}>
            Créer une arène
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {actives.length > 0 ? (
            <section>
              <div className="mb-6 flex items-center gap-2.5">
                <Flame aria-hidden="true" className="size-5 text-accent" />
                <h2 className="text-h3 font-semibold text-ink">Combats en cours</h2>
                <Badge color="red">{actives.length}</Badge>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                {actives.map(debat => (
                  <ArenaCard key={debat.id} {...debat} />
                ))}
              </div>
            </section>
          ) : null}

          {terminees.length > 0 ? (
            <section>
              <div className="mb-6 flex items-center gap-2.5">
                <ListChecks aria-hidden="true" className="size-5 text-accent" />
                <h2 className="text-h3 font-semibold text-ink">Résultats terminés</h2>
                <Badge color="gray">{terminees.length}</Badge>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                {terminees.map(debat => (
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
