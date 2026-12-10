'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Diamond,
  Eye,
  Gem,
  Heart,
  Medal,
  MessageSquare,
  Share2,
  Target,
  Trophy,
  Vote,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import ShareButton from '@/components/ui/ShareButton';
import { cn } from '@/lib/utils';

export interface HallOfFameCardProps {
  id: string;
  title: string;
  type: 'article' | 'debat' | 'annonce' | 'avis';
  author: {
    username: string;
    avatar?: string;
    score?: number;
  };
  zone?: string;
  category?: string;
  rank: number;
  views?: number;
  likes?: number;
  shares?: number;
  comments?: number;
  reliabilityScore?: number;
  votesCount?: number;
  featuredDate: string;
  description?: string;
  coverImage?: string;
  trophy?: 'gold' | 'silver' | 'bronze' | 'platinum' | 'diamond';
  achievement?: string;
}

/** Le trophée est une icône ; la couleur vient des tokens (accent, zones, encre). */
const TROPHIES: Record<string, { Icon: LucideIcon; className: string }> = {
  platinum: { Icon: Gem, className: 'text-ink-muted' },
  diamond: { Icon: Diamond, className: 'text-zone-savoir' },
  gold: { Icon: Trophy, className: 'text-accent' },
  silver: { Icon: Medal, className: 'text-ink-muted' },
  bronze: { Icon: Award, className: 'text-zone-forum' },
};

const TYPE_LABELS: Record<string, string> = {
  article: 'Article',
  debat: 'Débat',
  annonce: 'Annonce',
  avis: 'Avis',
};

export const HallOfFameCard: React.FC<HallOfFameCardProps> = ({
  id,
  title,
  type,
  author,
  zone,
  category,
  rank,
  views = 0,
  likes = 0,
  shares = 0,
  comments = 0,
  reliabilityScore,
  votesCount,
  featuredDate,
  description,
  coverImage,
  trophy = 'bronze',
  achievement,
}) => {
  const { Icon: TrophyIcon, className: trophyColor } = TROPHIES[trophy] ?? TROPHIES.bronze;

  // La quatrième statistique dépend du type de contenu
  const fourth = type === 'debat'
    ? { value: votesCount ?? 0, label: 'Votes', Icon: Vote }
    : reliabilityScore
      ? { value: `${reliabilityScore}%`, label: 'Fiabilité', Icon: Target }
      : { value: shares, label: 'Partages', Icon: Share2 };

  const stats = [
    { key: 'views', value: views > 1000 ? `${Math.floor(views / 1000)}k` : views, label: 'Vues', Icon: Eye },
    { key: 'likes', value: likes > 1000 ? `${Math.floor(likes / 1000)}k` : likes, label: 'Likes', Icon: Heart },
    { key: 'comments', value: comments, label: 'Commentaires', Icon: MessageSquare },
    { key: 'fourth', value: fourth.value, label: fourth.label, Icon: fourth.Icon },
  ];

  return (
    <article className="group relative overflow-hidden rounded-md border border-line bg-surface-1 transition-colors duration-200 ease-out hover:border-line-strong">
      <div className="relative p-6 pb-4">
        {/* Rang */}
        <div
          className={cn(
            'text-h2 font-semibold tabular-nums leading-none',
            rank === 1 ? 'text-accent' : 'text-ink-subtle',
          )}
        >
          #{rank}
        </div>

        {/* Trophée */}
        <div
          className={cn(
            'absolute right-6 top-6 flex size-10 items-center justify-center rounded-sm border border-line bg-surface-2',
            trophyColor,
          )}
        >
          <TrophyIcon aria-hidden="true" className="size-5" />
        </div>

        {/* Type, zone, catégorie */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="rounded-xs border border-line bg-surface-2 px-2 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-ink-muted">
            {TYPE_LABELS[type] ?? type}
          </span>
          {zone ? (
            <span className="rounded-xs bg-surface-2 px-2 py-1 text-xs text-ink-subtle">{zone}</span>
          ) : null}
          {category ? (
            <span className="rounded-xs bg-surface-2 px-2 py-1 text-xs text-ink-subtle">{category}</span>
          ) : null}
        </div>

        {/* Auteur */}
        <div className="mt-4 flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-3 text-sm font-semibold text-accent">
            {author.username?.slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">@{author.username}</p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {author.score ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium tabular-nums text-accent">
                  <Trophy aria-hidden="true" className="size-3" />
                  {author.score} pts
                </span>
              ) : null}
              <span className="text-xs text-ink-subtle">
                Mis en avant le {new Date(featuredDate).toLocaleDateString('fr-FR')}
              </span>
            </div>
          </div>
        </div>

        {/* Titre et description */}
        <h3 className="mt-4 line-clamp-2 text-h4 font-semibold leading-snug text-ink">{title}</h3>

        {description ? (
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-muted">{description}</p>
        ) : null}

        {/* Distinction */}
        {achievement ? (
          <p className="mt-4 flex items-center justify-center gap-1.5 rounded-sm border border-accent/30 bg-accent/10 p-3 text-center text-xs font-semibold text-accent">
            <Award aria-hidden="true" className="size-3.5" />
            {achievement}
          </p>
        ) : null}
      </div>

      {/* Visuel */}
      {coverImage ? (
        <div className="px-6 pb-4">
          <div className="relative h-40 overflow-hidden rounded-sm border border-line">
            {/* eslint-disable-next-line @next/next/no-img-element -- visuel distant de carte : l'optimiseur n'apporte rien ici */}
            <img
              src={coverImage}
              alt={title}
              className="size-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
            <span className="absolute left-2 top-2 rounded-xs bg-accent px-2 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-accent-ink">
              Hall of Fame
            </span>
          </div>
        </div>
      ) : null}

      {/* Statistiques */}
      <div className="px-6 pb-4">
        <div className="grid grid-cols-2 gap-4 rounded-md border border-line bg-surface-2 p-4 text-center">
          {stats.map(({ key, value, label, Icon }) => (
            <div key={key}>
              <div className="text-h4 font-semibold tabular-nums text-ink">{value}</div>
              <div className="mt-1 flex items-center justify-center gap-1 text-xs text-ink-subtle">
                <Icon aria-hidden="true" className="size-3" />
                {label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between gap-4 px-6 pb-6">
        <Link
          href={`/${type === 'article' ? (zone || 'pulse') : type === 'debat' ? 'forum' : type}/${id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors duration-150 hover:underline"
        >
          Voir le contenu
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>

        <ShareButton
          type={type === 'article' ? 'article' : 'debat'}
          id={id}
          title={title}
          sharesCount={shares}
          size="sm"
        />
      </div>
    </article>
  );
};

export default HallOfFameCard;
