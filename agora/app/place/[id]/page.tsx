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
    const desc = `📢 ${annonce.category ?? ""}${price}${location}`;

    return {
      title: annonce.title,
      description: desc,
      openGraph: {
        title: `📢 ${annonce.title}`,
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
        title: `📢 ${annonce.title}`,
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
    <div className="py-8 max-w-4xl mx-auto px-4">
      <div className="flex items-start justify-between gap-4 mb-6">
        <h1 className="text-4xl font-bold text-white">{annonce.title}</h1>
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
      
      <div className="flex items-center gap-4 text-sm text-gray-400 mb-6 pb-4 border-b border-gray-800">
        <span>Par {annonce.authorName || `utilisateur #${annonce.authorId}`}</span>
        <span>•</span>
        <span>{annonce.location}</span>
        <span>•</span>
        <span>{new Date(annonce.createdAt).toLocaleDateString('fr-FR')}</span>
      </div>

      {annonce.price && (
        <div className="mb-6">
          <span className="text-3xl font-bold text-yellow-400">
            {annonce.price} {annonce.currency || '€'}
          </span>
        </div>
      )}
      
      <div className="mt-8 prose prose-invert max-w-none">
        <RichTextRenderer content={annonce.description} />
      </div>

      {annonce.contact && (
        <div className="mt-8 p-4 bg-gray-900/50 rounded-lg border border-gray-800">
          <h3 className="text-lg font-semibold text-white mb-2">Contact</h3>
          <p className="text-gray-300">{annonce.contact}</p>
        </div>
      )}

      {/* Avis et réputation - AnnonceReviews */}
      <AnnonceReviews annonceId={annonce.id} />

      {/* Comments Section */}
      <div className="mt-12 p-6 bg-gray-900/50 rounded-xl border border-gray-800">
        <CommentSection 
          targetId={annonce.id}
          targetType="annonce"
        />
      </div>
    </div>
  );
}
