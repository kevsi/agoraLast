import React from 'react';
import Link from 'next/link';
import { FolderOpen } from 'lucide-react';
import { articlesAPI } from '@/lib/api';
import { Article } from '@/types/article';

export default async function DossiersPage() {
  let articles: Article[] = [];
  
  try {
    const res = await articlesAPI.getAll();
    articles = res.data || [];
  } catch (error) {
    console.error('Error fetching dossiers:', error);
  }

  // Group articles by category/zone to create dossiers
  const dossiers = Array.from(
    articles.reduce((acc, article) => {
      const zone = article.zone || 'autres';
      if (!acc.has(zone)) {
        acc.set(zone, { slug: zone, title: zone.charAt(0).toUpperCase() + zone.slice(1), count: 0 });
      }
      const dossier = acc.get(zone)!;
      dossier.count++;
      return acc;
    }, new Map<string, { slug: string; title: string; count: number }>()).values()
  );

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-h1 font-semibold leading-[1.1] text-ink">Dossiers</h1>
        <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
          {"Collections thématiques d'articles"}
        </p>
      </header>

      {dossiers.length === 0 ? (
        <div className="rounded-md border border-dashed border-line py-20 text-center">
          <FolderOpen aria-hidden="true" className="mx-auto size-8 text-ink-subtle" />
          <h2 className="mt-4 text-h4 font-semibold text-ink">Aucun dossier disponible</h2>
          <p className="mt-1 text-sm text-ink-muted">Crée du contenu pour former des dossiers</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {dossiers.map((d) => (
            <Link
              key={d.slug}
              href={`/dossiers/${d.slug}`}
              className="group rounded-md border border-line bg-surface-1 p-6 transition-colors duration-200 ease-out hover:border-line-strong hover:bg-surface-2"
            >
              <h2 className="text-h4 font-semibold text-ink transition-colors duration-150 group-hover:text-accent">
                {d.title}
              </h2>
              <p className="mt-2 text-sm text-ink-muted">{d.count} article(s)</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
