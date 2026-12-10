'use client';

import { ArrowUpRight, Newspaper } from 'lucide-react';
import { dateRelative, cn } from '@/lib/utils';

/**
 * Champs réellement lus par la ligne d'auteur. Le type reste structurel : les
 * appelants passent l'article complet de l'API, on n'exige que ce qu'on affiche.
 */
export interface ArticleAuthorArticle {
  isExternal?: boolean;
  sourceName?: string | null;
  sourceFavicon?: string | null;
  sourceUrl?: string | null;
  publishedAt?: string | null;
  createdAt?: string | null;
  author?: { username?: string | null; reputation?: number | null } | null;
}

export function ArticleAuthor({
  article,
  size = 'sm',
}: {
  article: ArticleAuthorArticle;
  size?: 'sm' | 'md';
}) {
  const sm = size === 'sm';
  const avatar = sm ? 'size-5 text-[0.625rem]' : 'size-7 text-[0.6875rem]';
  const name = sm ? 'text-xs' : 'text-sm';
  const meta = sm ? 'text-[0.6875rem]' : 'text-xs';

  const Separator = (
    <span aria-hidden="true" className="text-ink-subtle">
      ·
    </span>
  );

  const renderDate = (value?: string | null) => (
    <span className={cn('text-ink-subtle', meta)}>{dateRelative(value ?? '')}</span>
  );

  const renderSourceLink = (url: string) => (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'inline-flex items-center gap-1 text-ink-muted transition-colors duration-150 hover:text-accent',
        meta,
      )}
    >
      Source
      <ArrowUpRight aria-hidden="true" className="size-3" />
    </a>
  );

  const row = 'flex flex-wrap items-center gap-x-2 gap-y-1';

  // Article externe : on nomme la source, on ne la déguise pas en auteur AGORA.
  if (article.isExternal && article.sourceName) {
    return (
      <div className={row}>
        {article.sourceFavicon ? (
          // eslint-disable-next-line @next/next/no-img-element -- favicon distant de 16 px : l'optimiseur n'apporte rien
          <img
            src={article.sourceFavicon}
            alt={article.sourceName}
            className={cn('rounded-xs object-contain', sm ? 'size-3.5' : 'size-4')}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        ) : null}
        <span className={cn('font-semibold text-ink', name)}>{article.sourceName}</span>
        {Separator}
        {renderDate(article.publishedAt ?? article.createdAt)}
        {article.sourceUrl ? (
          <>
            {Separator}
            {renderSourceLink(article.sourceUrl)}
          </>
        ) : null}
      </div>
    );
  }

  // Article externe sans nom de source
  if (article.isExternal) {
    return (
      <div className={row}>
        <span
          aria-hidden="true"
          className={cn('flex items-center justify-center rounded-full bg-surface-3 text-ink-muted', avatar)}
        >
          <Newspaper className="size-3" />
        </span>
        <span className={cn('font-semibold text-ink', name)}>Source externe</span>
        {Separator}
        {renderDate(article.publishedAt ?? article.createdAt)}
        {article.sourceUrl ? (
          <>
            {Separator}
            {renderSourceLink(article.sourceUrl)}
          </>
        ) : null}
      </div>
    );
  }

  // Article AGORA avec auteur
  if (article.author) {
    const reputation = article.author.reputation ?? 0;
    return (
      <div className={row}>
        <span
          className={cn('flex items-center justify-center rounded-full bg-surface-3 font-semibold text-accent', avatar)}
        >
          {article.author.username?.slice(0, 2).toUpperCase()}
        </span>
        <span className={cn('font-semibold text-ink', name)}>@{article.author.username}</span>
        {reputation > 0 ? (
          <span className="rounded-full border border-accent/30 bg-accent/10 px-2 py-0.5 text-[0.625rem] font-semibold tabular-nums text-accent">
            {reputation} pts
          </span>
        ) : null}
        {Separator}
        {renderDate(article.createdAt)}
      </div>
    );
  }

  // Article AGORA sans auteur : la signature de la rédaction
  return (
    <div className={row}>
      <span
        className={cn('flex items-center justify-center rounded-full bg-surface-3 font-semibold text-ink', avatar)}
      >
        AG
      </span>
      <span className={cn('font-semibold text-ink', name)}>AGORA</span>
      {Separator}
      {renderDate(article.createdAt)}
      {article.sourceName && article.sourceName !== 'Test System' ? (
        <>
          {Separator}
          <span className={cn('text-ink-muted', meta)}>{article.sourceName}</span>
        </>
      ) : null}
    </div>
  );
}
