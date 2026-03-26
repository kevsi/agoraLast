import React from 'react';
import type { Metadata } from 'next';
import { forumAPI } from '@/lib/api';
import { notFound } from 'next/navigation';
import CommentSection from '@/components/comments/CommentSection';
import ShareButton from '@/components/ui/ShareButton';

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
    const desc = `🔥 ${pourPercent}% Pour · ${contre}% Contre — ${votes} participants`;

    return {
      title: String(debate.title),
      description: desc,
      openGraph: {
        title: `🔥 Débat : ${debate.title}`,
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
        title: `🔥 Débat : ${debate.title}`,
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
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <div className="bg-gray-900/50 backdrop-blur-sm border-b border-white/10 py-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h1 className="text-4xl font-black text-white mb-4">{String(debat.title)}</h1>
              <p className="text-lg text-gray-300 max-w-3xl">{String(debat.description)}</p>
              <p className="mt-4 text-sm text-gray-400">
                Par Utilisateur #{debat.authorId as number}
              </p>
            </div>
            <ShareButton
              type="debat"
              id={id}
              title={String(debat.title)}
              sharesCount={(debat.sharesCount as number) ?? 0}
              size="md"
              meta={{ pourPercent, votesCount: totalVotes }}
            />
          </div>
        </div>
      </div>

      {/* Split Screen Arène */}
      <div className="flex min-h-[600px]">
        {/* Pour Side */}
        <div className="flex-1 bg-gradient-to-br from-emerald-950/50 to-emerald-900/30 p-8 border-r border-white/10 relative overflow-hidden">
          <div className="absolute top-4 right-4 flex -space-x-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="w-8 h-8 bg-emerald-500/20 border-2 border-emerald-500/30 rounded-full flex items-center justify-center text-xs font-bold text-emerald-400 animate-pulse" style={{ animationDelay: `${i * 200}ms` }}>
                {String.fromCharCode(65 + i)}
              </div>
            ))}
          </div>
          <div className="h-full flex flex-col">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center animate-bounce">
                <span className="text-2xl">✅</span>
              </div>
              <h2 className="text-3xl font-black text-emerald-400">POUR</h2>
              <div className="text-2xl font-bold text-emerald-400 animate-pulse">{pourCount}</div>
            </div>
            <div className="flex-1 bg-emerald-500/10 rounded-2xl p-6 border border-emerald-500/20 hover:border-emerald-500/40 transition-all duration-300">
              <p className="text-emerald-100 text-lg leading-relaxed">
                Arguments en faveur de cette proposition. Les participants pour cette thèse développent leurs idées ici.
              </p>
            </div>
            <button className="mt-6 bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-3 px-6 rounded-full transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-emerald-500/30 animate-pulse">
              Voter POUR
            </button>
          </div>
        </div>

        {/* Central Vote Bar */}
        <div className="w-24 bg-gray-900 flex flex-col items-center justify-center border-x border-white/10 relative">
          <div className="writing-vertical text-white font-bold text-sm mb-4 animate-pulse">VOTES</div>
          <div className="flex-1 w-6 bg-gray-800 rounded-full relative overflow-hidden shadow-inner">
            <div
              className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-emerald-500 to-emerald-400 transition-all duration-1000 ease-out shadow-lg"
              style={{ height: `${pourPercent}%` }}
            />
            <div
              className="absolute top-0 left-0 right-0 bg-gradient-to-b from-red-500 to-red-400 transition-all duration-1000 ease-out shadow-lg"
              style={{ height: `${contrePercent}%` }}
            />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-yellow-400 rounded-full animate-ping"></div>
          </div>
          <div className="text-xs text-gray-400 mt-4 font-bold animate-pulse">{totalVotes} votes</div>
        </div>

        {/* Contre Side */}
        <div className="flex-1 bg-gradient-to-br from-red-950/50 to-red-900/30 p-8 border-l border-white/10 relative overflow-hidden">
          <div className="absolute top-4 left-4 flex -space-x-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="w-8 h-8 bg-red-500/20 border-2 border-red-500/30 rounded-full flex items-center justify-center text-xs font-bold text-red-400 animate-pulse" style={{ animationDelay: `${i * 200}ms` }}>
                {String.fromCharCode(78 + i)}
              </div>
            ))}
          </div>
          <div className="h-full flex flex-col">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center animate-bounce">
                <span className="text-2xl">❌</span>
              </div>
              <h2 className="text-3xl font-black text-red-400">CONTRE</h2>
              <div className="text-2xl font-bold text-red-400 animate-pulse">{contreCount}</div>
            </div>
            <div className="flex-1 bg-red-500/10 rounded-2xl p-6 border border-red-500/20 hover:border-red-500/40 transition-all duration-300">
              <p className="text-red-100 text-lg leading-relaxed">
                Arguments contre cette proposition. Les opposants développent leurs contre-arguments ici.
              </p>
            </div>
            <button className="mt-6 bg-red-500 hover:bg-red-400 text-white font-bold py-3 px-6 rounded-full transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-red-500/30 animate-pulse">
              Voter CONTRE
            </button>
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="p-6 bg-gray-900/50 rounded-xl border border-gray-800">
          <CommentSection 
            targetId={parseInt(id)}
            targetType="debat"
          />
        </div>
      </div>
    </div>
  );
}

