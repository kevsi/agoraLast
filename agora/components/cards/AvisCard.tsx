import React from 'react';
import Link from 'next/link';
import { MessageCircle, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface AvisCardProps {
  title: string;
  slug: string;
  rating?: number | null; // 1-5, optional - only show stars if rating exists
  excerpt: string;
}

export const AvisCard: React.FC<AvisCardProps> = ({
  title,
  slug,
  rating,
  excerpt,
}) => {
  // Only show stars if rating is defined and between 1-5
  const hasRating = typeof rating === 'number' && rating >= 1 && rating <= 5;

  const stars = hasRating ? Array.from({ length: 5 }, (_, i) => (
    <Star
      key={i}
      aria-hidden="true"
      className={cn(
        'size-3.5 transition-colors duration-150',
        i < rating! ? 'fill-current text-accent' : 'text-line-strong',
      )}
    />
  )) : null;

  return (
    <Link
      href={`/avis/${slug}`}
      className="group relative block overflow-hidden rounded-md border border-line bg-surface-1 p-4 transition-colors duration-200 ease-out hover:border-line-strong"
      data-zone="avis"
    >
      <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-zone-avis px-2 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-bg">
        <MessageCircle aria-hidden="true" className="size-3" />
        Avis
      </span>
      <div className="pt-8">
        <h3 className="mb-2 text-h4 font-semibold text-ink transition-colors duration-150 group-hover:text-accent">{title}</h3>
        {stars && <div className="mt-1 flex gap-1">{stars}</div>}
        {!stars && hasRating === false && (
          <div className="mt-1 text-xs italic text-ink-subtle">Note bientôt disponible</div>
        )}
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-muted">{excerpt}</p>
      </div>
      <div className="absolute bottom-0 left-4 right-4 h-0.5 origin-left scale-x-0 rounded-full bg-zone-avis transition-transform duration-500 group-hover:scale-x-100" />
    </Link>
  );
};

export default AvisCard;
