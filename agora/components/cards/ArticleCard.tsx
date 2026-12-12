'use client';

import React from 'react';
import Link from 'next/link';
import { Zap } from 'lucide-react';
import { getImageUrl } from '@/lib/imageUtils';
import ShareButton from '@/components/ui/ShareButton';
import { ArticleAuthor } from '@/components/ui/ArticleAuthor';
import type { ArticleAuthorArticle } from '@/components/ui/ArticleAuthor';

export interface ArticleCardProps {
  title: string;
  slug: string;
  excerpt: string;
  coverImage?: string;
  createdAt?: string;
  reactions?: Record<string, number>;
  zone?: string;
  id?: string | number;
  sharesCount?: number;
  article?: ArticleAuthorArticle; // Article object with author/external info
}

export const ArticleCard: React.FC<ArticleCardProps> = ({
  title,
  slug,
  excerpt,
  coverImage,
  createdAt,
  reactions = {},
  zone = 'pulse',
  id,
  sharesCount = 0,
  article,
}) => {
  const [imageSrc, setImageSrc] = React.useState<string>(getImageUrl(coverImage, zone));
  const [imageError, setImageError] = React.useState(false);

  const handleImageError = () => {
    if (!imageError) {
      const fallback = getImageUrl(undefined, zone);
      if (fallback !== imageSrc) {
        setImageSrc(fallback);
        setImageError(true);
      }
    }
  };

  return (
    <div
      className="group relative block min-h-96 overflow-hidden rounded-md border border-line bg-surface-1 transition-colors duration-200 ease-out hover:border-line-strong"
      data-zone="pulse"
    >
      <Link href={`/pulse/${slug}`} className="block">
        <div className="relative h-48 w-full overflow-hidden bg-surface-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- couvertures distantes : l'hôte amont peut répondre 403 */}
          <img
            src={imageSrc}
            alt={title}
            onError={handleImageError}
            className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-bg/60 via-transparent to-transparent" />
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-zone-pulse px-3 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-bg">
            <Zap aria-hidden="true" className="size-3" />
            Pulse
          </span>
        </div>
        <div className="relative p-6">
          <h3 className="mb-2 text-h4 font-semibold leading-snug text-ink transition-colors duration-150 group-hover:text-accent">
            {title}
          </h3>
          {article && <div className="mb-3">{<ArticleAuthor article={article} size="sm" />}</div>}
          {!article && createdAt && (
            <p className="mb-3 text-xs text-ink-subtle">{new Date(createdAt).toLocaleDateString()}</p>
          )}
          <p className="mb-4 line-clamp-3 text-sm leading-relaxed text-ink-muted">{excerpt}</p>
        </div>
      </Link>

      {/* Actions footer */}
      <div className="flex items-center justify-between gap-2 px-6 pb-4">
        {Object.keys(reactions).length > 0 && (
          <div className="flex space-x-3 text-sm">
            {Object.entries(reactions).map(([emoji, count]) => (
              <span key={emoji} className="inline-flex cursor-pointer items-center transition-all duration-200 hover:scale-125 group/reaction">
                <span className="group-hover/reaction:animate-bounce">{emoji}</span>
                <span className="ml-1 font-semibold text-ink-muted transition-colors group-hover/reaction:text-accent">{count}</span>
              </span>
            ))}
          </div>
        )}
        {id && (
          <ShareButton
            type="article"
            id={String(id)}
            title={title}
            slug={slug}
            excerpt={excerpt}
            coverImage={coverImage}
            sharesCount={sharesCount}
            size="sm"
          />
        )}
      </div>

      <div className="absolute bottom-0 left-6 right-6 h-0.5 origin-left scale-x-0 rounded-full bg-zone-pulse transition-transform duration-500 group-hover:scale-x-100" />
    </div>
  );
};

export default ArticleCard;
