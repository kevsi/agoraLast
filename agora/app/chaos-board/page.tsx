import React from 'react';
import Link from 'next/link';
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
import { ProposeChaosForm } from '@/components/forum/ProposeChaosForm';
import { buttonStyles } from '@/components/ui/button-styles';
import { cn } from '@/lib/utils';
import { forumAPI } from '@/lib/api';
import type { Debat } from '@/types/debat';

/** Pastille de filtre : même forme que les puces de `/recherche`. */
const filterChip =
  'inline-flex items-center gap-2 rounded-full border border-line bg-surface-2 px-3.5 py-1.5 text-xs font-medium text-ink-muted transition-colors duration-150 hover:border-line-strong hover:text-ink';

/** Pastille de filtre active. */
const filterChipActive =
  'inline-flex items-center gap-2 rounded-full border border-accent bg-accent/10 px-3.5 py-1.5 text-xs font-semibold text-ink';

/** Pastille de comptage d'une section. */
const countBadge =
  'rounded-full border px-2 py-0.5 text-xs font-semibold tabular-nums';

/** Plages de chaos proposées dans le filtre, et leur borne. */
const HEAT_RANGES: Array<{ key: string; label: string; min: number; max: number }> = [
  { key: 'extreme', label: 'Extrême (80-100%)', min: 80, max: 100 },
  { key: 'eleve', label: 'Élevé (60-80%)', min: 60, max: 80 },
  { key: 'modere', label: 'Modéré (40-60%)', min: 40, max: 60 },
  { key: 'calme', label: 'Calme (20-40%)', min: 20, max: 40 },
  { key: 'glacial', label: 'Glacial (0-20%)', min: 0, max: 20 },
];

/**
 * Chaleur du chaos, dérivée des votes RÉELS du débat : un scrutin divisé
 * (50/50) est maximal, un consensus (100/0) est nul. Sans vote, aucune
 * mesure -> 0. Remplace le Math.random() de l'ancienne version (audit
 * du 2026-12-11 : données simulées, pseudos `user${index}`).
 */
const realHeatLevel = (debat: Debat): number => {
  const votes = (debat.pourCount ?? 0) + (debat.contreCount ?? 0);
  if (votes === 0) return 0;
  const pourPercent = ((debat.pourCount ?? 0) / votes) * 100;
  return Math.round(100 - Math.abs(pourPercent - 50) * 2);
};

const realStatus = (
  status: Debat['status'],
): ChaosCardProps['status'] => {
  if (status === 'open') return 'voting';
  if (status === 'closed') return 'selected';
  return 'rejected';
};

interface ChaosBoardPageProps {
  searchParams: Promise<{ heat?: string }>;
}

export default async function ChaosBoardPage({ searchParams }: ChaosBoardPageProps) {
  const { heat: heatFilter } = await searchParams;
  const range = HEAT_RANGES.find((r) => r.key === heatFilter);

  let chaosTopics: ChaosCardProps[] = [];

  try {
    // limit 50 : getDebates() page 1 ne renvoie que 10 débats triés par date,
    // les plus anciens (déjà en arène) en seraient exclus (mesuré 2026-12-12).
    const res = (await forumAPI.getDebates({ page: 1, limit: 50 })) as {
      data: Debat[];
      meta: unknown;
    };
    chaosTopics = (res.data ?? [])
      .filter((d) => d.category === 'chaos-board')
      .map((debat): ChaosCardProps => ({
        id: String(debat.id),
        title: debat.title,
        description: debat.description ?? undefined,
        author: {
          username: debat.author?.username ?? `auteur-${debat.authorId ?? '?'}`,
        },
        votesCount: (debat.pourCount ?? 0) + (debat.contreCount ?? 0),
        category: debat.category,
        status: realStatus(debat.status),
        createdAt: debat.createdAt,
        sharesCount: debat.sharesCount,
        heatLevel: realHeatLevel(debat),
      }));
  } catch (error) {
    console.error('Error fetching chaos-board topics:', error);
  }

  const filtered = range
    ? chaosTopics.filter(
        (t) => (t.heatLevel ?? 0) >= range.min && (t.heatLevel ?? 0) <= range.max,
      )
    : chaosTopics;

  // Trier par niveau de chaos (plus chaud en premier)
  chaosTopics.sort((a, b) => (b.heatLevel ?? 0) - (a.heatLevel ?? 0));

  const stats = {
    total: chaosTopics.length,
    voting: chaosTopics.filter((t) => t.status === 'voting').length,
    selected: chaosTopics.filter((t) => t.status === 'selected').length,
    avgHeat:
      chaosTopics.length > 0
        ? Math.round(
            chaosTopics.reduce((sum, t) => sum + (t.heatLevel ?? 0), 0) /
              chaosTopics.length,
          )
        : 0,
    totalVotes: chaosTopics.reduce((sum, t) => sum + t.votesCount, 0),
  };

  const sectionTitle = range
    ? `${range.label} — ${filtered.length} sujet(s)`
    : null;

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

          {/* Statistiques — calculées sur les votes réels de la base */}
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

          {/* Actions — proposition inline pour les membres connectés,
              liens réels pour le reste */}
          <div className="mt-8 flex flex-col items-center gap-3">
            <ProposeChaosForm />
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
            prefetch={false}
            href="/charte" className={buttonStyles('outline', 'lg')}>
                <Dices aria-hidden="true" className="size-4" />
                Voir les règles du chaos
              </Link>
              <Link
            prefetch={false}
            href="/hall-of-fame" className={buttonStyles('outline', 'lg')}>
                <TrendingUp aria-hidden="true" className="size-4" />
                Historique du chaos
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Filtres par niveau de chaos — liens serveur (?heat=…) */}
      <section className="border-b border-line bg-bg py-4">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <span className="text-xs font-medium text-ink-subtle">Filtrer par chaos:</span>
          {HEAT_RANGES.map(({ key, label, min, max }) => {
            const Icon =
              key === 'extreme' ? Flame : key === 'eleve' ? FlameKindling : key === 'modere' ? Zap : key === 'calme' ? Smile : Snowflake;
            return (
              <Link
            prefetch={false}
                            key={key}
                href={heatFilter === key ? '/chaos-board' : `/chaos-board?heat=${key}`}
                className={heatFilter === key ? filterChipActive : filterChip}
              >
                <Icon aria-hidden="true" className="size-3.5" />
                {label}
              </Link>
            );
          })}
          <Link
            prefetch={false}
                        href="/chaos-board"
            className={heatFilter ? filterChip : filterChipActive}
          >
            Tout afficher
          </Link>
        </div>
      </section>

      {/* Contenu principal */}
      <div className="py-8">
        {chaosTopics.length === 0 ? (
          <div className="rounded-md border border-dashed border-line py-20 text-center">
            <Tornado aria-hidden="true" className="mx-auto size-8 text-ink-subtle" />
            <h2 className="mt-4 text-h4 font-semibold text-ink">Le chaos est vide</h2>
            <p className="mt-1 text-sm text-ink-muted">Proposez le premier sujet chaotique !</p>
            <div className="mt-6 flex justify-center">
              <ProposeChaosForm />
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-md border border-dashed border-line py-20 text-center">
            <Snowflake aria-hidden="true" className="mx-auto size-8 text-ink-subtle" />
            <h2 className="mt-4 text-h4 font-semibold text-ink">
              Aucun sujet dans cette plage de chaos
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Les propositions sans vote restent en dessous de 20 %.
            </p>
            <Link
            prefetch={false}
            href="/chaos-board" className={cn(buttonStyles('outline', 'lg', 'mt-6'))}>
              Tout afficher
            </Link>
          </div>
        ) : (
          <div className="space-y-10">
            {sectionTitle && (
              <p className="text-center text-sm text-ink-muted" aria-live="polite">
                {sectionTitle}
              </p>
            )}

            {/* Sujets en vote */}
            {filtered.filter((t) => t.status === 'voting').length > 0 && (
              <section>
                <div className="mb-5 flex items-center gap-2.5">
                  <h2 className="flex items-center gap-2 text-h3 font-semibold text-ink">
                    <Vote aria-hidden="true" className="size-4 text-zone-avis" />
                    Sujets en vote
                  </h2>
                  <span className={cn(countBadge, 'border-zone-avis/30 bg-zone-avis/10 text-zone-avis')}>
                    {filtered.filter((t) => t.status === 'voting').length}
                  </span>
                </div>
                <div className="grid gap-6 lg:grid-cols-2">
                  {filtered
                    .filter((t) => t.status === 'voting')
                    .map((topic) => (
                      <ChaosCard key={topic.id} {...topic} />
                    ))}
                </div>
              </section>
            )}

            {/* Autres propositions (la répartition voting/sélectionné vient du statut réel) */}
            {filtered.filter((t) => t.status !== 'voting').length > 0 && (
              <section>
                <div className="mb-5 flex items-center gap-2.5">
                  <h2 className="flex items-center gap-2 text-h3 font-semibold text-ink">
                    <Lightbulb aria-hidden="true" className="size-4 text-ink-subtle" />
                    Autres propositions
                  </h2>
                  <span className={cn(countBadge, 'border-line bg-surface-2 text-ink-muted')}>
                    {filtered.filter((t) => t.status !== 'voting').length}
                  </span>
                </div>
                <div className="grid gap-6 lg:grid-cols-2">
                  {filtered
                    .filter((t) => t.status !== 'voting')
                    .map((topic) => (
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
