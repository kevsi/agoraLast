import React from 'react';
import {
  Dices,
  Flame,
  FlameKindling,
  Lightbulb,
  Smile,
  Snowflake,
  Tornado,
  TrendingUp,
  Vote,
  Zap,
} from 'lucide-react';
import { ChaosCard, type ChaosCardProps } from '@/components/cards/ChaosCard';
import { buttonStyles } from '@/components/ui/button-styles';
import { cn } from '@/lib/utils';
import { forumAPI } from '@/lib/api';

/** Pastille de filtre : même forme que les puces de `/recherche`. */
const filterChip =
  'inline-flex items-center gap-2 rounded-full border border-line bg-surface-2 px-3.5 py-1.5 text-xs font-medium text-ink-muted transition-colors duration-150 hover:border-line-strong hover:text-ink';

/** Pastille de comptage d'une section. */
const countBadge =
  'rounded-full border px-2 py-0.5 text-xs font-semibold tabular-nums';

export default async function ChaosBoardPage() {
  let chaosTopics: ChaosCardProps[] = [];
  
  try {
    const res = await forumAPI.getDebates();
    // Filtrer les débats de catégorie "chaos-board" et ajouter des données simulées
    chaosTopics = res.data?.filter(d => d.category === 'chaos-board').map((topic, index): ChaosCardProps => ({
      ...topic,
      author: {
        username: `user${index + 1}`,
      },
      heatLevel: Math.floor(Math.random() * 100), // Niveau de chaos aléatoire
      status: index === 0 ? 'voting' : index === 1 ? 'selected' : index < 4 ? 'proposed' : 'rejected',
      isVoted: Math.random() > 0.7, // 30% de chance d'avoir voté
      votesCount: Math.floor(Math.random() * 200) + 10,
      category: ['Technologie', 'Société', 'Politique', 'Culture', 'Science'][Math.floor(Math.random() * 5)],
      createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
    })) || [];
  } catch (error) {
    console.error('Error fetching chaos-board topics:', error);
  }

  // Trier par niveau de chaos (plus chaud en premier)
  chaosTopics.sort((a, b) => (b.heatLevel ?? 0) - (a.heatLevel ?? 0));

  const stats = {
    total: chaosTopics.length,
    voting: chaosTopics.filter(t => t.status === 'voting').length,
    selected: chaosTopics.filter(t => t.status === 'selected').length,
    avgHeat: chaosTopics.length > 0 ? Math.round(chaosTopics.reduce((sum, t) => sum + (t.heatLevel ?? 0), 0) / chaosTopics.length) : 0,
    totalVotes: chaosTopics.reduce((sum, t) => sum + t.votesCount, 0),
  };

  return (
    <div className="min-h-screen bg-bg">
      {/* En-tête */}
      <section className="border-b border-line bg-surface-1 py-10">
        <div className="text-center">
          <h1 className="flex items-center justify-center gap-3 text-h1 font-semibold leading-[1.1] text-ink">
            <Tornado aria-hidden="true" className="size-8 shrink-0 text-accent" />
            Chaos Board
          </h1>
          <p className="mt-3 text-h4 text-ink-muted">
            Votez pour les sujets les plus chaotiques • Le chaos décide du prochain débat
          </p>

          {/* Statistiques */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm">
            <span className="flex items-center gap-2 text-ink-muted">
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-accent" />
              <span className="font-semibold tabular-nums text-ink">{stats.total}</span> propositions
            </span>
            <span className="flex items-center gap-2 text-ink-muted">
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-zone-avis" />
              <span className="font-semibold tabular-nums text-ink">{stats.voting}</span> en vote
            </span>
            <span className="flex items-center gap-2 text-ink-muted">
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-zone-place" />
              <span className="font-semibold tabular-nums text-ink">{stats.selected}</span> sélectionnés
            </span>
            <span className="flex items-center gap-2 text-ink-muted">
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-zone-pulse" />
              <span className="font-semibold tabular-nums text-ink">{stats.avgHeat}%</span> chaos moyen
            </span>
            <span className="flex items-center gap-2 text-ink-muted">
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-zone-forum" />
              <span className="font-semibold tabular-nums text-ink">{stats.totalVotes}</span> votes totaux
            </span>
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button className={buttonStyles('primary', 'lg')}>
              <Flame aria-hidden="true" className="size-4" />
              Proposer un sujet chaotique
            </button>
            <button className={buttonStyles('outline', 'lg')}>
              <Dices aria-hidden="true" className="size-4" />
              Voir les règles du chaos
            </button>
            <button className={buttonStyles('outline', 'lg')}>
              <TrendingUp aria-hidden="true" className="size-4" />
              Historique du chaos
            </button>
          </div>
        </div>
      </section>

      {/* Filtres par niveau de chaos */}
      <section className="border-b border-line bg-bg py-4">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <span className="text-xs font-medium text-ink-subtle">Filtrer par chaos:</span>
          <button className={filterChip}>
            <Flame aria-hidden="true" className="size-3.5 text-zone-pulse" />
            Extrême (80-100%)
          </button>
          <button className={filterChip}>
            <FlameKindling aria-hidden="true" className="size-3.5 text-zone-forum" />
            Élevé (60-80%)
          </button>
          <button className={filterChip}>
            <Zap aria-hidden="true" className="size-3.5 text-accent" />
            Modéré (40-60%)
          </button>
          <button className={filterChip}>
            <Smile aria-hidden="true" className="size-3.5 text-zone-place" />
            Calme (20-40%)
          </button>
          <button className={filterChip}>
            <Snowflake aria-hidden="true" className="size-3.5 text-zone-savoir" />
            Glacial (0-20%)
          </button>
          <button className={filterChip}>Tout afficher</button>
        </div>
      </section>

      {/* Contenu principal */}
      <div className="py-8">
        {chaosTopics.length === 0 ? (
          <div className="rounded-md border border-dashed border-line py-20 text-center">
            <Tornado aria-hidden="true" className="mx-auto size-8 text-ink-subtle" />
            <h2 className="mt-4 text-h4 font-semibold text-ink">Le chaos est vide</h2>
            <p className="mt-1 text-sm text-ink-muted">Proposez le premier sujet chaotique !</p>
            <button className={buttonStyles('primary', 'lg', 'mt-6')}>
              <Dices aria-hidden="true" className="size-4" />
              Lancer le chaos
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Sujets en vote */}
            {chaosTopics.filter(t => t.status === 'voting').length > 0 && (
              <section>
                <div className="mb-5 flex items-center gap-2.5">
                  <h2 className="flex items-center gap-2 text-h3 font-semibold text-ink">
                    <Vote aria-hidden="true" className="size-4 text-zone-avis" />
                    Sujets en vote
                  </h2>
                  <span className={cn(countBadge, 'border-zone-avis/30 bg-zone-avis/10 text-zone-avis')}>
                    {chaosTopics.filter(t => t.status === 'voting').length}
                  </span>
                </div>
                <div className="grid gap-6 lg:grid-cols-2">
                  {chaosTopics.filter(t => t.status === 'voting').map((topic) => (
                    <ChaosCard key={topic.id} {...topic} />
                  ))}
                </div>
              </section>
            )}

            {/* Sujets les plus chauds */}
            {chaosTopics.filter(t => (t.heatLevel ?? 0) >= 60).length > 0 && (
              <section>
                <div className="mb-5 flex items-center gap-2.5">
                  <h2 className="flex items-center gap-2 text-h3 font-semibold text-ink">
                    <Flame aria-hidden="true" className="size-4 text-zone-pulse" />
                    Sujets les plus chauds
                  </h2>
                  <span className={cn(countBadge, 'border-zone-pulse/30 bg-zone-pulse/10 text-zone-pulse')}>
                    {chaosTopics.filter(t => (t.heatLevel ?? 0) >= 60).length}
                  </span>
                </div>
                <div className="grid gap-6 lg:grid-cols-2">
                  {chaosTopics.filter(t => (t.heatLevel ?? 0) >= 60 && t.status !== 'voting').map((topic) => (
                    <ChaosCard key={topic.id} {...topic} />
                  ))}
                </div>
              </section>
            )}

            {/* Autres propositions */}
            {chaosTopics.filter(t => (t.heatLevel ?? 0) < 60 && t.status !== 'voting').length > 0 && (
              <section>
                <div className="mb-5 flex items-center gap-2.5">
                  <h2 className="flex items-center gap-2 text-h3 font-semibold text-ink">
                    <Lightbulb aria-hidden="true" className="size-4 text-ink-subtle" />
                    Autres propositions
                  </h2>
                  <span className={cn(countBadge, 'border-line bg-surface-2 text-ink-muted')}>
                    {chaosTopics.filter(t => (t.heatLevel ?? 0) < 60 && t.status !== 'voting').length}
                  </span>
                </div>
                <div className="grid gap-6 lg:grid-cols-2">
                  {chaosTopics.filter(t => (t.heatLevel ?? 0) < 60 && t.status !== 'voting').map((topic) => (
                    <ChaosCard key={topic.id} {...topic} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>

      {/* Pied de page */}
      <div className="mt-12 border-t border-line bg-surface-1 py-8">
        <div className="text-center">
          <p className="flex items-center justify-center gap-2 text-ink-muted">
            <Tornado aria-hidden="true" className="size-4 text-accent" />
            {"Le Chaos Board est alimenté par la communauté d'Agora"}
          </p>
          <p className="mt-3 text-xs text-ink-subtle">
            Les sujets les plus chaotiques sont sélectionnés chaque semaine pour devenir des débats officiels
          </p>
        </div>
      </div>
    </div>
  );
}
