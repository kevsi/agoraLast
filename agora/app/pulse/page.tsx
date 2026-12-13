"use client";

import React, { useEffect } from 'react';
import Link from 'next/link';
import { Inbox } from 'lucide-react';
import { ArticleCardLarge } from '@/components/cards/ArticleCardLarge';
import { articlesAPI } from '@/lib/api';
import { Article } from '@/types/article';
import { getImageUrl } from '@/lib/imageUtils';

/** Sections de la zone : la puce mène à la page de section correspondante. */
const SECTIONS = [
  { label: 'Monde', href: '/pulse/monde' },
  { label: 'Tech', href: '/pulse/tech' },
  { label: 'Économie', href: '/pulse/economie' },
  { label: 'Culture', href: '/pulse/culture' },
];

const chip =
  'rounded-full border border-line bg-surface-2 px-4 py-1.5 text-sm text-ink-muted transition-colors duration-150 hover:border-line-strong hover:text-ink';

const cardLink =
  'group flex flex-col overflow-hidden rounded-md border border-line bg-surface-1 transition-colors duration-200 ease-out hover:border-line-strong';

export default function PulsePage() {
  const [articles, setArticles] = React.useState<Article[]>([]);

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        // Toutes les catégories fines de la zone (tech, monde, economie, culture) :
        // filtrer sur une catégorie héritée ('ACTUALITES') ne renvoyait qu'un reliquat.
        const res = await articlesAPI.getAll({ zone: 'pulse', limit: 24 }) as { data: Article[]; meta: unknown };
        setArticles(res.data || []);
      } catch (error) {
        console.error('Error fetching pulse articles:', error);
      }
    };
    fetchArticles();
  }, []);

  return (
    <div className="space-y-12">
      {/* En-tête de zone */}
      <header className="stagger-item">
        <h1 className="font-wordmark text-display font-semibold leading-[1.1] text-ink">PULSE</h1>
        <p className="reading-copy mt-4 text-base text-ink-muted">
          {"L'info en temps réel. Actualités, analyses et tendances qui font bouger le monde."}
        </p>
        {/* Sections de la zone — chaque puce mène à sa page */}
        <nav aria-label="Sections de la zone Pulse" className="mt-6 flex flex-wrap gap-2">
          {SECTIONS.map(section => (
            <Link key={section.href} href={section.href} className={chip}>
              {section.label}
            </Link>
          ))}
        </nav>
      </header>

      {/* Featured Article */}
      {articles.length > 0 && (
        <section className="stagger-item">
          <ArticleCardLarge
            title={articles[0].title}
            slug={articles[0].slug}
            excerpt={articles[0].excerpt || ''}
            image={articles[0].coverImage}
            date={articles[0].createdAt}
            zone="pulse"
          />
        </section>
      )}

      {/* Grid Section - Asymmetric */}
      <section className="stagger-item">
        <div className="mb-5 flex flex-wrap items-center gap-2.5">
          <h2 className="text-h2 font-semibold leading-[1.1] text-ink">Dernières actualités</h2>
          <span className="rounded-full border border-line bg-surface-2 px-2 py-0.5 text-xs font-semibold tabular-nums text-ink-muted">
            {articles.length}
          </span>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {articles.slice(1).map((a) => (
            <Link key={a.id} href={`/pulse/${a.slug}`} className={cardLink}>
              <div className="relative h-48 overflow-hidden bg-surface-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- couvertures distantes : l'hôte amont peut répondre 403 */}
                <img
                  src={a.coverImage ? getImageUrl(a.coverImage, 'pulse') : getImageUrl(undefined, 'pulse')}
                  alt={a.title}
                  className="size-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="line-clamp-2 text-h4 font-semibold leading-snug text-ink transition-colors duration-150 group-hover:text-accent">
                  {a.title}
                </h3>
                <p className="mt-2 text-xs text-ink-subtle">
                  {new Date(a.createdAt).toLocaleDateString('fr-FR')}
                </p>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-muted">{a.excerpt || ''}</p>
                <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-xs text-ink-subtle">
                  <span className="truncate">@{a.author?.username || 'auteur'}</span>
                  <span className="shrink-0 tabular-nums">{a.viewCount || 0} vues</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Empty State */}
      {articles.length === 0 && (
        <div className="stagger-item flex flex-col items-center justify-center rounded-md border border-line bg-surface-1 px-6 py-16 text-center">
          <Inbox aria-hidden="true" className="size-7 text-ink-subtle" />
          <h2 className="mt-4 text-h3 font-semibold text-ink">Aucune actualité</h2>
          <p className="mt-1.5 text-sm text-ink-muted">{"Sois le premier à partager l'info"}</p>
        </div>
      )}
    </div>
  );
}
