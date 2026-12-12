import React from 'react';
import Link from 'next/link';
import { Flame } from 'lucide-react';
import { DebatCard } from '@/components/cards/DebatCard';
import { forumAPI } from '@/lib/api';
import { Debat } from '@/types/debat';
import { cn } from '@/lib/utils';

/** Mêmes sections et mêmes teintes que `ForumSidebar` (une teinte de zone par sous-section). */
const SECTIONS = [
  { label: 'Arènes', href: '/forum/arenes', dot: 'bg-zone-pulse' },
  { label: 'Chaos Board', href: '/forum/chaos-board', dot: 'bg-zone-avis' },
  { label: 'Discussions', href: '/forum/discussions', dot: 'bg-zone-savoir' },
  { label: 'Hall of Fame', href: '/forum/hall-of-fame', dot: 'bg-zone-forum' },
];

const chip =
  'inline-flex items-center gap-2 rounded-full border border-line bg-surface-2 px-3 py-1.5 text-sm text-ink-muted transition-colors duration-150 hover:border-line-strong hover:text-ink';

export const revalidate = 0; // listes de donnees : jamais prerender au build (gel constate 2026-12-12)

export default async function ForumPage() {
  let debats: Debat[] = [];

  try {
    const res = (await forumAPI.getDebates()) as { data: Debat[]; meta: unknown };
    debats = res.data || [];
  } catch (error) {
    console.error('Error fetching debates:', error);
  }

  return (
    <div className="space-y-10">
      {/* En-tête */}
      <header className="border-b border-line pb-8">
        <div className="mb-3 flex items-center gap-2.5">
          <span aria-hidden="true" className="h-px w-6 bg-accent" />
          <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-accent">
            Forum
          </span>
        </div>
        <h1 className="text-h1 font-semibold leading-[1.1] text-ink">Forum</h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-ink-muted">
          Les grandes confrontations. Débats structurés et échanges passionnés sur tous les sujets.
        </p>
        <nav aria-label="Sections du forum" className="mt-6 flex flex-wrap gap-2">
          {SECTIONS.map(section => (
            <Link key={section.href} href={section.href} className={chip}>
              <span aria-hidden="true" className={cn('size-2 rounded-full', section.dot)} />
              {section.label}
            </Link>
          ))}
        </nav>
      </header>

      {/* Débats */}
      {debats.length === 0 ? (
        <div className="py-20 text-center">
          <Flame aria-hidden="true" className="mx-auto size-8 text-ink-subtle" />
          <h2 className="mt-4 text-h4 font-semibold text-ink">
            {"Aucun débat pour l'instant"}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">Lance le premier débat</p>
        </div>
      ) : (
        <section>
          <div className="mb-6">
            <h2 className="text-h2 font-semibold leading-[1.1] text-ink">Débats actifs</h2>
            <span aria-hidden="true" className="mt-3 block h-px w-16 bg-accent" />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {debats.map((d, idx) => (
              <div key={d.id} className="stagger-item" style={{ animationDelay: `${(idx + 3) * 100}ms` }}>
                <DebatCard {...d} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
