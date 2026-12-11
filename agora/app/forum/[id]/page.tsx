import React from 'react';
import type { Metadata } from 'next';
import { forumAPI } from '@/lib/api';
import { notFound } from 'next/navigation';
import CommentSection from '@/components/comments/CommentSection';
import ShareButton from '@/components/ui/ShareButton';
import VoteArena from '@/components/forum/VoteArena';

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

      {/* Arène Pour / Contre (composant client : les boutons appellent votesAPI) */}
        <VoteArena
          debateId={parseInt(id)}
          initialPour={pourCount}
          initialContre={contreCount}
        />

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
