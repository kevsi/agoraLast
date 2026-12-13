import React from 'react';
import { Inbox } from 'lucide-react';
import { TutoCard } from '@/components/cards/TutoCard';
import { articlesAPI } from '@/lib/api';
import { Article } from '@/types/article';

export default async function TechniquePage() {
  let tutorials: Article[] = [];
  
  try {
    const res = await articlesAPI.getAll({ zone: 'savoir', category: 'technique', limit: 24 }) as { data: Article[]; meta: unknown };
    tutorials = res.data?.filter(a => a.category === 'technique') || [];
  } catch (error) {
    console.error('Error fetching technique tutorials:', error);
  }

  return (
    <div className="space-y-8">
      <header>
        <div className="mb-3 flex items-center gap-2.5">
          <span aria-hidden="true" className="h-px w-6 bg-accent" />
          <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-accent">
            Savoir
          </span>
        </div>
        <h1 className="text-h1 font-semibold leading-[1.1] text-ink">Technique</h1>
        <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-ink-muted">
          Dev, design, outils pro
        </p>
      </header>

      {tutorials.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-md border border-line bg-surface-1 px-6 py-16 text-center">
          <Inbox aria-hidden="true" className="size-7 text-ink-subtle" />
          <h2 className="mt-4 text-h4 font-semibold text-ink">Aucun tutoriel technique</h2>
          <p className="mt-1 text-sm text-ink-muted">Sois le premier à partager</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {tutorials.map((t) => (
            <TutoCard key={t.slug} {...t} />
          ))}
        </div>
      )}
    </div>
  );
}
