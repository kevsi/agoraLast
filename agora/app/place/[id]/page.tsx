import React from 'react';
import type { Metadata } from 'next';
import { annoncesAPI } from '@/lib/api';
import { Annonce } from '@/types/annonce';
import { notFound } from 'next/navigation';
import { RichTextRenderer } from '@/components/editor/RichTextRenderer';
import { AnnonceReviews } from '@/components/annonces/AnnonceReviews';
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
    const annonce = (await annoncesAPI.getOne(id)) as Annonce | null;

    if (!annonce) {
      return { title: "Annonce · AGORA" };
    }

    const price = annonce.price ? ` · ${annonce.price}€` : "";
    const location = annonce.location ? ` à ${annonce.location}` : "";
    const desc = ` ${annonce.category ?? ""}${price}${location}`;

    return {
      title: annonce.title,
      description: desc,
      openGraph: {
        title: ` ${annonce.title}`,
        description: `${annonce.category ?? ""}${price}${location}`,
        images: [
          {
            url: annonce.images?.[0] ?? "/og/og-default-place.svg",
            width: 1200,
            height: 630,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: ` ${annonce.title}`,
        description: desc,
        images: [annonce.images?.[0] ?? "/og/og-default-place.svg"],
      },
    };
  } catch {
    return { title: "Annonce · AGORA" };
  }
}

export default async function AnnonceDetail({ params }: Props) {
  const { id } = await params;
  let annonce: Annonce | null = null;
  
  try {
    console.log(`[DEBUG] Fetching annonce with id: ${id}`);
    annonce = await annoncesAPI.getOne(id) as Annonce;
    console.log(`[DEBUG] Annonce fetched successfully:`, annonce);
  } catch (error) {
    console.error('[ERROR] Error fetching annonce:', error);
  }
  
  if (!annonce) {
    console.error(`[ERROR] Annonce not found for id: ${id}`);
    return notFound();
  }
  
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <h1 className="text-h1 font-semibold leading-[1.1] text-ink">{annonce.title}</h1>
        <ShareButton
          type="annonce"
          id={id}
          title={annonce.title}
          coverImage={annonce.images?.[0]}
          sharesCount={annonce.sharesCount ?? 0}
          size="md"
          meta={{ category: annonce.category, price: String(annonce.price) }}
        />
      </div>
      
      <div className="mb-6 flex flex-wrap items-center gap-3 border-b border-line pb-4 text-xs text-ink-subtle">
        <span>Par {annonce.authorName || `utilisateur #${annonce.authorId}`}</span>
        <span aria-hidden="true">•</span>
        <span>{annonce.location}</span>
        <span aria-hidden="true">•</span>
        <span>{new Date(annonce.createdAt).toLocaleDateString('fr-FR')}</span>
      </div>

      {annonce.price && (
        <div className="mb-6">
          <span className="text-h2 font-semibold tabular-nums text-accent">
            {annonce.price} {annonce.currency || '€'}
          </span>
        </div>
      )}
      
      <div className="mt-8">
        <RichTextRenderer content={annonce.description} pageTitle={annonce.title} />
      </div>

      {annonce.contact && (
        <div className="mt-8 rounded-md border border-line bg-surface-2 p-5">
          <h2 className="mb-2 text-h3 font-semibold text-ink">Contact</h2>
          <p className="text-sm leading-relaxed text-ink-muted">{annonce.contact}</p>
        </div>
      )}

      {/* Avis et réputation - AnnonceReviews */}
      <AnnonceReviews annonceId={annonce.id} />

      {/* Comments Section */}
      <div className="mt-12 rounded-md border border-line bg-surface-1 p-6">
        <CommentSection 
          targetId={annonce.id}
          targetType="annonce"
        />
      </div>
    </div>
  );
}
