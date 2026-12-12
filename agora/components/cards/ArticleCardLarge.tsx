'use client';

import React from 'react';
import Link from 'next/link';
import { Zap } from 'lucide-react';
import { getImageUrl } from '@/lib/imageUtils';
import { ArticleAuthor } from '@/components/ui/ArticleAuthor';
import type { ArticleAuthorArticle } from '@/components/ui/ArticleAuthor';

export interface ArticleCardLargeProps {
  title: string;
  slug: string;
  excerpt: string;
  image?: string;
  date?: string;
  zone?: string;
  article?: ArticleAuthorArticle; // Article object with author/external info
}

export const ArticleCardLarge: React.FC<ArticleCardLargeProps> = ({
  title,
  slug,
  excerpt,
  image,
  date,
  zone = 'pulse',
  article,
}) => {
  const [imageSrc, setImageSrc] = React.useState<string>(getImageUrl(image, zone));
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
    <Link
      href={`/pulse/${slug}`}
      className="group relative block overflow-hidden rounded-md border border-line bg-surface-1 transition-colors duration-200 ease-out hover:border-line-strong"
      data-zone="pulse"
    >
      <div className="relative h-64 w-full overflow-hidden bg-surface-2">
        {/* eslint-disable-next-line @next/next/no-img-element -- couverture distante : l'hôte amont peut répondre 403 */}
        <img
          src={imageSrc}
          alt={title}
          onError={handleImageError}
          className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg/70 via-transparent to-transparent" />
        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-zone-pulse px-3 py-1.5 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-bg">
          <Zap aria-hidden="true" className="size-3.5" />
          Pulse
        </span>
      </div>
      <div className="relative p-8">
        <h2 className="mb-3 text-h2 font-semibold leading-snug text-ink transition-colors duration-150 group-hover:text-accent">
          {title}
        </h2>
        {article && <div className="mb-4">{<ArticleAuthor article={article} size="md" />}</div>}
        {!article && date && <p className="mb-4 text-sm text-ink-subtle">{date}</p>}
        <p className="mb-6 text-base leading-relaxed text-ink-muted">{excerpt}</p>
        <div className="absolute bottom-0 left-8 right-8 h-1 origin-left scale-x-0 bg-zone-pulse transition-transform duration-500 group-hover:scale-x-100" />
      </div>
    </Link>
  );
};

export default ArticleCardLarge;
