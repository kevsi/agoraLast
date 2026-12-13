import React from 'react';
import Link from 'next/link';
import { BookOpen } from 'lucide-react';

export interface TutoCardProps {
  title: string;
  slug: string;
  progress?: number; // 0-100
  image?: string;
}

export const TutoCard: React.FC<TutoCardProps> = ({
  title,
  slug,
  progress = 0,
  image,
}) => {
  return (
    <Link
      href={`/savoir/${slug}`}
      className="group relative block overflow-hidden rounded-md border border-line bg-surface-1 transition-colors duration-200 ease-out hover:border-line-strong"
      data-zone="savoir"
    >
      {image && (
        <div className="relative h-40 w-full overflow-hidden bg-surface-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- visuel distant de carte : l'optimiseur n'apporte rien ici */}
          <img src={image} alt={title} className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-bg/60 via-transparent to-transparent" />
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-zone-savoir px-3 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-bg">
            <BookOpen aria-hidden="true" className="size-3" />
            Savoir
          </span>
        </div>
      )}
      <div className="relative p-6">
        <h3 className="mb-4 text-h4 font-semibold leading-snug text-ink">{title}</h3>
        {/* La piste de progression n'a de sens que si une progression existe :
            à 0 %, elle affichait une barre vide sur chaque carte de liste. */}
        {progress > 0 && (
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
            <div
              className="h-full rounded-full bg-zone-savoir transition-[width] duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
        <div className="absolute bottom-0 left-6 right-6 h-0.5 origin-left scale-x-0 rounded-full bg-zone-savoir transition-transform duration-500 group-hover:scale-x-100" />
      </div>
    </Link>
  );
};

export default TutoCard;
