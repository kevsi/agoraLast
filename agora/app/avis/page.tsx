import React from 'react';
import Link from 'next/link';
import { Inbox } from 'lucide-react';
import { AvisCard } from '@/components/cards/AvisCard';
import { articlesAPI } from '@/lib/api';
import { Article } from '@/types/article';

/** Sections de la zone : la puce mène à la page de section correspondante. */
const SECTIONS = [
  { label: 'Produits', href: '/avis/produits' },
  { label: 'Culture', href: '/avis/culture' },
  { label: 'Services', href: '/avis/services' },
  { label: 'Confrontations', href: '/avis/confrontations' },
];

const chip =
  'rounded-full border border-line bg-surface-2 px-4 py-1.5 text-sm text-ink-muted transition-colors duration-150 hover:border-line-strong hover:text-ink';

export const revalidate = 0; // donnees vivantes : pas de prerender gelee (audit 2026-12-12)

export default async function AvisPage() {
  let avis: Article[] = [];
  
  try {
    // Toutes les catégories fines (produits, services, culture, confrontations).
    const res = await articlesAPI.getAll({ zone: 'avis', limit: 24 }) as { data: Article[]; meta: unknown };
    avis = res.data || [];
  } catch (error) {
    console.error('Error fetching avis articles:', error);
  }

  return (
    <div className="space-y-12">
      {/* En-tête de zone */}
      <header className="stagger-item">
        <h1 className="font-wordmark text-display font-semibold leading-[1.1] text-ink">AVIS</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-muted">
          {"Les vraies critiques. Avis authentiques et confrontations d'opinions sur la communauté."}
        </p>
        {/* Sections de la zone — chaque puce mène à sa page */}
        <nav aria-label="Sections de la zone Avis" className="mt-6 flex flex-wrap gap-2">
          {SECTIONS.map(section => (
            <Link key={section.href} href={section.href} className={chip}>
              {section.label}
            </Link>
          ))}
        </nav>
      </header>

      {/* Avis Grid */}
      {avis.length === 0 ? (
        <div className="stagger-item flex flex-col items-center justify-center rounded-md border border-line bg-surface-1 px-6 py-16 text-center">
          <Inbox aria-hidden="true" className="size-7 text-ink-subtle" />
          <h2 className="mt-4 text-h3 font-semibold text-ink">{"Aucun avis pour l'instant"}</h2>
          <p className="mt-1.5 text-sm text-ink-muted">Partage ton opinion</p>
        </div>
      ) : (
        <section className="stagger-item">
          <div className="mb-5 flex flex-wrap items-center gap-2.5">
            <h2 className="text-h2 font-semibold leading-[1.1] text-ink">Critiques &amp; Avis</h2>
            <span className="rounded-full border border-line bg-surface-2 px-2 py-0.5 text-xs font-semibold tabular-nums text-ink-muted">
              {avis.length}
            </span>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {avis.map((a) => (
              <AvisCard
                key={a.slug}
                {...a}
                rating={a.rating ?? undefined}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
