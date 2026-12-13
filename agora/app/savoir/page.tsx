import React from 'react';
import Link from 'next/link';
import { Inbox } from 'lucide-react';
import { TutoCard } from '@/components/cards/TutoCard';
import { articlesAPI } from '@/lib/api';
import { Article } from '@/types/article';

/** Sections de la zone : la puce mène à la page de section correspondante. */
const SECTIONS = [
  { label: 'Débutant', href: '/savoir/debutant' },
  { label: 'Technique', href: '/savoir/technique' },
  { label: 'Guides', href: '/savoir/guides' },
  { label: 'Top', href: '/savoir/top' },
];

const chip =
  'rounded-full border border-line bg-surface-2 px-4 py-1.5 text-sm text-ink-muted transition-colors duration-150 hover:border-line-strong hover:text-ink';

export const revalidate = 0; // données vivantes : pas de prerender gelé

export default async function SavoirPage() {
  let tutorials: Article[] = [];
  
  try {
    // Toutes les catégories fines (technique, guides, debutant, top) :
    // 'TUTORIELS' n'existe plus dans la taxonomie et ne renvoyait rien.
    const res = await articlesAPI.getAll({ zone: 'savoir', limit: 24 }) as { data: Article[]; meta: unknown };
    tutorials = res.data || [];
  } catch (error) {
    console.error('Error fetching savoir tutorials:', error);
  }

  return (
    <div className="space-y-12">
      {/* En-tête de zone */}
      <header className="stagger-item">
        <h1 className="font-wordmark text-display font-semibold leading-[1.1] text-ink">SAVOIR</h1>
        <p className="reading-copy mt-4 text-base text-ink-muted">
          Apprendre ensemble. Tutoriels, guides et connaissances partagées par la communauté.
        </p>
        {/* Sections de la zone — chaque puce mène à sa page */}
        <nav aria-label="Sections de la zone Savoir" className="mt-6 flex flex-wrap gap-2">
          {SECTIONS.map(section => (
            <Link key={section.href} href={section.href} className={chip}>
              {section.label}
            </Link>
          ))}
        </nav>
      </header>

      {/* Tutorials Grid */}
      {tutorials.length === 0 ? (
        <div className="stagger-item flex flex-col items-center justify-center rounded-md border border-line bg-surface-1 px-6 py-16 text-center">
          <Inbox aria-hidden="true" className="size-7 text-ink-subtle" />
          <h2 className="mt-4 text-h3 font-semibold text-ink">{"Aucun tutoriel pour l'instant"}</h2>
          <p className="mt-1.5 text-sm text-ink-muted">Sois le premier à partager ton savoir</p>
        </div>
      ) : (
        <section className="stagger-item">
          <div className="mb-5 flex flex-wrap items-center gap-2.5">
            <h2 className="text-h2 font-semibold leading-[1.1] text-ink">Tutoriels disponibles</h2>
            <span className="rounded-full border border-line bg-surface-2 px-2 py-0.5 text-xs font-semibold tabular-nums text-ink-muted">
              {tutorials.length}
            </span>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {tutorials.map((t) => (
              <TutoCard key={t.slug} {...t} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
