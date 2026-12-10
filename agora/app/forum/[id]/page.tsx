import React from 'react';
import type { Metadata } from 'next';
import { Check, X } from 'lucide-react';
import { forumAPI } from '@/lib/api';
import { notFound } from 'next/navigation';
import CommentSection from '@/components/comments/CommentSection';
import ShareButton from '@/components/ui/ShareButton';
import { buttonStyles } from '@/components/ui/button-styles';

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  try {
    const { id } = await params;
    const debate = (await forumAPI.getOne(id)) as unknown as Record<string, unknown> | null;

    if (!debate) {
      return { title: "Débat · AGORA" };
    }

    const pourPercent = (debate.pourPercent as number) ?? 50;
    const contre = 100 - pourPercent;
    const votes = (debate.votesCount as number) ?? 0;
    const desc = ` ${pourPercent}% Pour · ${contre}% Contre — ${votes} participants`;

    return {
      title: String(debate.title),
      description: desc,
      openGraph: {
        title: ` Débat : ${debate.title}`,
        description: desc,
        images: [
          {
            url: "/og/og-default-forum.svg",
            width: 1200,
            height: 630,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: ` Débat : ${debate.title}`,
        description: desc,
        images: ["/og/og-default-forum.svg"],
      },
    };
  } catch {
    return { title: "Débat · AGORA" };
  }
}

export default async function DebatDetail({ params }: Props) {
  const { id } = await params;
  let debat: Record<string, unknown> | null = null;

  try {
    console.log(`[DEBUG] Fetching debate with id: ${id}`);
    debat = await forumAPI.getOne(id) as unknown as Record<string, unknown>;
    console.log(`[DEBUG] Debate fetched successfully:`, debat);
  } catch (error) {
    console.error('[ERROR] Error fetching debate:', error);
  }

  if (!debat) {
    console.error(`[ERROR] Debate not found for id: ${id}`);
    return notFound();
  }

  // Use real vote data from the debate
  const pourCount = (debat.pourCount as number) || 0;
  const contreCount = (debat.contreCount as number) || 0;
  const totalVotes = pourCount + contreCount;
  const pourPercent = totalVotes > 0 ? (pourCount / totalVotes) * 100 : 50;
  const contrePercent = totalVotes > 0 ? (contreCount / totalVotes) * 100 : 50;

  return (
    <div className="space-y-8">
      {/* En-tête */}
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
        <div className="min-w-0 flex-1">
          <div className="mb-3 flex items-center gap-2.5">
            <span aria-hidden="true" className="h-px w-6 bg-accent" />
            <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-accent">
              Débat
            </span>
          </div>
          <h1 className="text-h1 font-semibold leading-[1.1] text-ink">{String(debat.title)}</h1>
          <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-ink-muted">
            {String(debat.description)}
          </p>
          <p className="mt-4 text-xs text-ink-subtle">Par Utilisateur #{debat.authorId as number}</p>
        </div>
        <ShareButton
          type="debat"
          id={id}
          title={String(debat.title)}
          sharesCount={(debat.sharesCount as number) ?? 0}
          size="md"
          meta={{ pourPercent, votesCount: totalVotes }}
        />
      </header>

      {/* Arène Pour / Contre */}
      <div className="flex flex-col overflow-hidden rounded-md border border-line lg:flex-row">
        {/* Pour */}
        <section className="flex flex-1 flex-col gap-6 border-t-2 border-t-zone-place bg-zone-place/10 p-6">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-zone-place/15 text-zone-place"
            >
              <Check className="size-5" />
            </span>
            <h2 className="text-h2 font-semibold leading-none text-zone-place">POUR</h2>
            <span className="ml-auto text-h3 font-semibold tabular-nums text-zone-place">
              {pourCount}
            </span>
          </div>
          <div className="flex-1 rounded-md border border-line bg-surface-1 p-6">
            <p className="text-sm leading-relaxed text-ink-muted">
              Arguments en faveur de cette proposition. Les participants pour cette thèse
              développent leurs idées ici.
            </p>
          </div>
          <button type="button" className={buttonStyles('primary', 'lg', 'w-full')}>
            Voter POUR
          </button>
        </section>

        {/* Barre de votes centrale */}
        <div className="flex flex-col items-center justify-center gap-4 bg-surface-2 p-4 lg:w-24 lg:border-x lg:border-x-line">
          <span className="text-[0.6875rem] font-semibold tracking-[0.18em] text-ink-subtle">
            VOTES
          </span>
          <div className="relative h-40 w-6 overflow-hidden rounded-full bg-surface-3 lg:h-auto lg:flex-1">
            <div
              className="absolute inset-x-0 bottom-0 bg-zone-place transition-all duration-500 ease-out"
              style={{ height: `${pourPercent}%` }}
            />
            <div
              className="absolute inset-x-0 top-0 bg-zone-pulse transition-all duration-500 ease-out"
              style={{ height: `${contrePercent}%` }}
            />
          </div>
          <span className="text-xs font-semibold tabular-nums text-ink-muted">
            {totalVotes} votes
          </span>
        </div>

        {/* Contre */}
        <section className="flex flex-1 flex-col gap-6 border-t-2 border-t-zone-pulse bg-zone-pulse/10 p-6">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-zone-pulse/15 text-zone-pulse"
            >
              <X className="size-5" />
            </span>
            <h2 className="text-h2 font-semibold leading-none text-zone-pulse">CONTRE</h2>
            <span className="ml-auto text-h3 font-semibold tabular-nums text-zone-pulse">
              {contreCount}
            </span>
          </div>
          <div className="flex-1 rounded-md border border-line bg-surface-1 p-6">
            <p className="text-sm leading-relaxed text-ink-muted">
              Arguments contre cette proposition. Les opposants développent leurs contre-arguments
              ici.
            </p>
          </div>
          <button type="button" className={buttonStyles('primary', 'lg', 'w-full')}>
            Voter CONTRE
          </button>
        </section>
      </div>

      {/* Commentaires */}
      <div className="rounded-md border border-line bg-surface-1 p-6">
        <CommentSection
          targetId={parseInt(id)}
          targetType="debat"
        />
      </div>
    </div>
  );
}
