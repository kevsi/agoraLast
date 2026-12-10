import React from 'react';
import Link from 'next/link';
import { MapPin, Megaphone } from 'lucide-react';
import ShareButton from '@/components/ui/ShareButton';

export interface AnnonceCardProps {
  title: string;
  id: string;
  location?: string;
  image?: string;
  sharesCount?: number;
  category?: string;
  price?: string;
}

export const AnnonceCard: React.FC<AnnonceCardProps> = ({
  title,
  id,
  location,
  image,
  sharesCount = 0,
  category,
  price,
}) => {
  return (
    <div
      className="group relative block overflow-hidden rounded-md border border-line bg-surface-1 transition-colors duration-200 ease-out hover:border-line-strong"
      data-zone="place"
    >
      <Link href={`/place/${id}`} className="block">
        {image && (
          <div className="relative h-36 w-full overflow-hidden bg-surface-2">
            {/* eslint-disable-next-line @next/next/no-img-element -- visuel distant de carte : l'optimiseur n'apporte rien ici */}
            <img
              src={image}
              alt={title}
              className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-bg/60 via-transparent to-transparent" />
            <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-zone-place px-2 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-bg">
              <Megaphone aria-hidden="true" className="size-3" />
              Place
            </span>
          </div>
        )}
        <div className="relative p-4">
          <h3 className="text-h4 font-semibold text-ink transition-colors duration-150 group-hover:text-accent">
            {title}
          </h3>
          {location && (
            <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-ink-subtle">
              <MapPin aria-hidden="true" className="size-3.5" />
              {location}
            </p>
          )}
          {price && (
            <p className="mt-1 text-sm font-semibold tabular-nums text-accent">{price}€</p>
          )}
        </div>
      </Link>

      {/* Actions footer */}
      <div className="flex items-center justify-between gap-2 px-4 pb-3">
        <div />
        <ShareButton
          type="annonce"
          id={id}
          title={title}
          coverImage={image}
          sharesCount={sharesCount}
          size="sm"
          meta={{ category, price }}
        />
      </div>

      <div className="absolute bottom-0 left-4 right-4 h-0.5 origin-left scale-x-0 rounded-full bg-zone-place transition-transform duration-500 group-hover:scale-x-100" />
    </div>
  );
};

export default AnnonceCard;
