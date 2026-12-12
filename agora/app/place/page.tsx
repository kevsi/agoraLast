import React from 'react';
import Link from 'next/link';
import { Inbox } from 'lucide-react';
import { AnnonceCard } from '@/components/cards/AnnonceCard';
import { annoncesAPI } from '@/lib/api';
import { Annonce } from '@/types/annonce';

/** Sections de la zone : la puce mène à la page de section correspondante. */
const SECTIONS = [
  { label: 'Emploi', href: '/place/emploi' },
  { label: 'Vente', href: '/place/vente' },
  { label: 'Collaboration', href: '/place/collaboration' },
  { label: 'Immobilier', href: '/place/immobilier' },
];

const chip =
  'rounded-full border border-line bg-surface-2 px-4 py-1.5 text-sm text-ink-muted transition-colors duration-150 hover:border-line-strong hover:text-ink';

export const revalidate = 0; // donnees vivantes : pas de prerender gelee (audit 2026-12-12)

export default async function PlacePage() {
  let annonces: Annonce[] = [];
  
  try {
    const res = await annoncesAPI.getAll() as { data: Annonce[]; meta: unknown };
    annonces = res.data || [];
  } catch (error) {
    console.error('Error fetching annonces:', error);
  }

  return (
    <div className="space-y-12">
      {/* En-tête de zone */}
      <header className="stagger-item">
        <h1 className="font-wordmark text-display font-semibold leading-[1.1] text-ink">PLACE</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-muted">
          Le marché communautaire. Achats, ventes, services et opportunités partagés.
        </p>
        {/* Sections de la zone — chaque puce mène à sa page */}
        <nav aria-label="Sections de la zone Place" className="mt-6 flex flex-wrap gap-2">
          {SECTIONS.map(section => (
            <Link key={section.href} href={section.href} className={chip}>
              {section.label}
            </Link>
          ))}
        </nav>
      </header>

      {/* Annonces Grid */}
      {annonces.length === 0 ? (
        <div className="stagger-item flex flex-col items-center justify-center rounded-md border border-line bg-surface-1 px-6 py-16 text-center">
          <Inbox aria-hidden="true" className="size-7 text-ink-subtle" />
          <h2 className="mt-4 text-h3 font-semibold text-ink">{"Aucune annonce pour l'instant"}</h2>
          <p className="mt-1.5 text-sm text-ink-muted">Sois le premier à publier</p>
        </div>
      ) : (
        <section className="stagger-item">
          <div className="mb-5 flex flex-wrap items-center gap-2.5">
            <h2 className="text-h2 font-semibold leading-[1.1] text-ink">Annonces disponibles</h2>
            <span className="rounded-full border border-line bg-surface-2 px-2 py-0.5 text-xs font-semibold tabular-nums text-ink-muted">
              {annonces.length}
            </span>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {annonces.map((a) => (
              <AnnonceCard key={a.id} {...a} id={a.id.toString()} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
