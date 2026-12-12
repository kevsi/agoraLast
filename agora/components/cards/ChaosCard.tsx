import React from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Flame } from 'lucide-react';
import ShareButton from '@/components/ui/ShareButton';
import { buttonStyles } from '@/components/ui/button-styles';
import { cn } from '@/lib/utils';

export interface ChaosCardProps {
  id: string;
  title: string;
  description?: string;
  author: {
    username: string;
    avatar?: string;
  };
  votesCount: number;
  isVoted?: boolean;
  category?: string;
  status?: 'proposed' | 'voting' | 'selected' | 'rejected';
  createdAt: string;
  sharesCount?: number;
  heatLevel?: number; // 0-100, intensité du chaos
}

/** Chaleur du chaos : trois paliers, trois tokens de zone — le chiffre reste affiché. */
const heatTone = (level: number) => {
  if (level >= 70) return { bar: 'bg-zone-pulse', dot: 'bg-zone-pulse' };
  if (level >= 40) return { bar: 'bg-zone-forum', dot: 'bg-zone-forum' };
  return { bar: 'bg-zone-savoir', dot: 'bg-zone-savoir' };
};

const STATUSES: Record<string, { label: string; className: string; dot?: string }> = {
  voting: {
    label: 'En vote',
    className: 'border-zone-avis/30 bg-zone-avis/10 text-zone-avis',
    dot: 'bg-zone-avis',
  },
  selected: {
    label: 'Sélectionné',
    className: 'border-zone-place/30 bg-zone-place/10 text-zone-place',
    dot: 'bg-zone-place',
  },
  rejected: { label: 'Rejeté', className: 'border-line bg-surface-2 text-ink-subtle' },
  proposed: { label: 'Proposé', className: 'border-line bg-surface-2 text-ink-muted', dot: 'bg-ink-subtle' },
};

export const ChaosCard: React.FC<ChaosCardProps> = ({
  id,
  title,
  description,
  author,
  votesCount = 0,
  isVoted = false,
  category,
  status = 'proposed',
  createdAt,
  sharesCount = 0,
  heatLevel = 0,
}) => {
  const tone = heatTone(heatLevel);
  const statusInfo = STATUSES[status] ?? STATUSES.proposed;

  return (
    <article className="group relative overflow-hidden rounded-md border border-line bg-surface-1 transition-colors duration-200 ease-out hover:border-line-strong">
      <div className="p-6 pb-4">
        {/* Statut + chaleur */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span
            className={cn(
              'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[0.6875rem] font-semibold uppercase tracking-[0.12em]',
              statusInfo.className,
            )}
          >
            {statusInfo.dot ? (
              <span aria-hidden="true" className={cn('size-1.5 rounded-full', statusInfo.dot)} />
            ) : null}
            {statusInfo.label}
          </span>

          {heatLevel > 0 ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums text-ink">
              <Flame aria-hidden="true" className={cn('size-3.5', heatLevel >= 70 ? 'text-zone-pulse' : 'text-ink-subtle')} />
              {heatLevel}%
            </span>
          ) : null}
        </div>

        {/* Auteur */}
        <div className="mt-4 flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-3 text-sm font-semibold text-accent">
            {author.username?.slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">@{author.username}</p>
            <p className="text-xs text-ink-subtle">
              {new Date(createdAt).toLocaleDateString('fr-FR')}
            </p>
          </div>
        </div>

        {/* Titre, description, catégorie */}
        <h3 className="mt-4 line-clamp-2 text-h4 font-semibold leading-snug text-ink">{title}</h3>

        {description ? (
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-muted">{description}</p>
        ) : null}

        {category ? (
          <span className="mt-4 inline-block rounded-xs bg-surface-2 px-2 py-1 text-xs text-ink-subtle">
            {category}
          </span>
        ) : null}
      </div>

      {/* Votes */}
      <div className="px-6 pb-4">
        <div className="rounded-md border border-line bg-surface-2 p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-ink">Chaos Votes</span>
            <span className="text-xs tabular-nums text-ink-muted">{votesCount} votes</span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
            <div
              className={cn('h-full rounded-full transition-[width] duration-500 ease-out', tone.bar)}
              style={{ width: `${Math.min(Math.max(heatLevel, 0), 100)}%` }}
            />
          </div>

          {heatLevel > 0 ? (
            <div className="mt-3 flex items-center gap-1" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, i) => (
                <span
                  key={i}
                  className={cn(
                    'size-2 rounded-full',
                    i < Math.ceil(heatLevel / 20) ? tone.dot : 'bg-surface-3',
                  )}
                />
              ))}
            </div>
          ) : null}

          {/* Le vote réel vit sur la page du débat (arène Pour/Contre) :
              le bouton d'origine était décoratif — aucun onClick (audit
              du 2026-12-11). Lien vers l'arène, style inchangé. */}
          <Link
            href={`/forum/${id}`}
            className={cn(
              buttonStyles(isVoted ? 'secondary' : 'primary', 'md'),
              'mt-4 w-full',
            )}
          >
            {isVoted ? (
              <>
                <Check aria-hidden="true" className="size-4" />
                Vote enregistré
              </>
            ) : (
              <>
                <Flame aria-hidden="true" className="size-4" />
                Voter pour le chaos
              </>
            )}
          </Link>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between gap-4 px-6 pb-6">
        <Link
          href={`/forum/${id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors duration-150 hover:underline"
        >
          Voir les détails
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>

        <ShareButton type="debat" id={id} title={title} sharesCount={sharesCount} size="sm" />
      </div>
    </article>
  );
};

export default ChaosCard;
