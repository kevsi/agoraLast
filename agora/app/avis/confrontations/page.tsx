import React from 'react';
import Link from 'next/link';
import { Inbox } from 'lucide-react';
import { AvisCard } from '@/components/cards/AvisCard';
import { articlesAPI } from '@/lib/api';
import { Article } from '@/types/article';
import { buttonStyles } from '@/components/ui/button-styles';

export const revalidate = 0; // donnees vivantes : pas de prerender gelee (audit 2026-12-12)

export default async function ConfrontationsPage() {
  let avis: Article[] = [];
  
  try {
    const res = await articlesAPI.getAll({ zone: 'avis', category: 'confrontations' }) as { data: Article[]; meta: unknown };
    avis = res.data?.filter(a => a.category === 'confrontations') || [];
  } catch (error) {
    console.error('Error fetching confrontations avis:', error);
  }

  return (
    <div className="space-y-8">
      <header>
        <div className="mb-3 flex items-center gap-2.5">
          <span aria-hidden="true" className="h-px w-6 bg-accent" />
          <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-accent">
            Avis
          </span>
        </div>
        <h1 className="text-h1 font-semibold leading-[1.1] text-ink">Confrontations</h1>
        <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-ink-muted">
          Deux auteurs, un seul sujet
        </p>
      </header>

      {avis.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-md border border-line bg-surface-1 px-6 py-16 text-center">
          <Inbox aria-hidden="true" className="size-7 text-ink-subtle" />
          <h2 className="mt-4 text-h4 font-semibold text-ink">Aucune confrontation</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Deux avis opposés sur un même sujet ouvriront cette page.
          </p>
          {/* État vide actionnable : sans lien, « sois le premier » était un cul-de-sac. */}
          <Link href="/forum" className={`${buttonStyles('secondary', 'sm')} mt-5`}>
            Lancer un débat
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {avis.map((a) => (
            <AvisCard key={a.slug} {...a} rating={a.rating ?? undefined} />
          ))}
        </div>
      )}
    </div>
  );
}
