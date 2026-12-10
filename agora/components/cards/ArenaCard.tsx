import React from 'react';
import Link from 'next/link';
import { Swords, Users, Vote } from 'lucide-react';
import ShareButton from '@/components/ui/ShareButton';
import { buttonStyles } from '@/components/ui/button-styles';

export interface ArenaCardProps {
  title: string;
  id: string;
  description?: string;
  participants?: number;
  votesCount?: number;
  pourPercent?: number;
  contrePercent?: number;
  category?: string;
  sharesCount?: number;
  isActive?: boolean;
  endTime?: string;
}

export const ArenaCard: React.FC<ArenaCardProps> = ({
  title,
  id,
  description,
  participants = 0,
  votesCount = 0,
  pourPercent = 50,
  contrePercent = 50,
  category,
  sharesCount = 0,
  isActive = false,
  endTime,
}) => {
  const pourCount = Math.round((votesCount * pourPercent) / 100);
  const contreCount = votesCount - pourCount;

  return (
    <div className="group relative overflow-hidden rounded-md border border-line bg-surface-1 transition-colors duration-200 hover:border-line-strong">
      <div className="p-6 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-zone-forum/30 bg-zone-forum/10 px-3 py-1.5 text-xs font-semibold text-zone-forum">
            <Swords aria-hidden="true" className="size-3.5" />
            Arène
          </span>
          {isActive && (
            <span className="inline-flex size-2 rounded-full bg-zone-place" aria-label="Arène active" />
          )}
          {isActive && endTime && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zone-pulse/30 bg-zone-pulse/10 px-3 py-1.5 text-xs font-medium text-zone-pulse">
              <span className="size-2 animate-pulse rounded-full bg-zone-pulse" />
              En cours
            </span>
          )}
        </div>

        <div className="pt-6">
          <h3 className="line-clamp-2 text-h4 font-semibold leading-snug text-ink transition-colors duration-150 group-hover:text-accent">
            {title}
          </h3>

          {description && (
            <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink-muted">
              {description}
            </p>
          )}

          {category && (
            <span className="mt-4 inline-block rounded-xs bg-surface-2 px-2 py-1 text-xs text-ink-subtle">
              {category}
            </span>
          )}
        </div>
      </div>

      <div className="px-6 pb-4">
        <div className="mb-4 grid grid-cols-2 gap-4">
          <div className="rounded-md border border-zone-place/30 bg-zone-place/10 p-4">
            <div className="mb-2 flex items-center justify-between text-xs font-semibold text-zone-place">
              <span>Pour</span>
              <span className="tabular-nums">{pourPercent}%</span>
            </div>
            <div className="font-semibold tabular-nums text-ink">{pourCount}</div>
            <div className="text-xs text-ink-subtle">votes</div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-surface-3">
              <div
                className="h-full bg-zone-place transition-all duration-300 ease-out"
                style={{ width: `${pourPercent}%` }}
              />
            </div>
          </div>

          <div className="rounded-md border border-zone-pulse/30 bg-zone-pulse/10 p-4">
            <div className="mb-2 flex items-center justify-between text-xs font-semibold text-zone-pulse">
              <span>Contre</span>
              <span className="tabular-nums">{contrePercent}%</span>
            </div>
            <div className="font-semibold tabular-nums text-ink">{contreCount}</div>
            <div className="text-xs text-ink-subtle">votes</div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-surface-3">
              <div
                className="h-full bg-zone-pulse transition-all duration-300 ease-out"
                style={{ width: `${contrePercent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 text-xs text-ink-subtle">
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Users aria-hidden="true" className="size-3.5" />
            {participants} participants
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Vote aria-hidden="true" className="size-3.5" />
            {votesCount} votes
          </span>
        </div>
      </div>

      <div className="px-6 pb-6">
        <div className="flex items-center justify-between gap-3">
          <Link href={`/forum/${id}`} className={buttonStyles('primary', 'sm')}>
            {isActive ? 'Rejoindre le combat' : 'Voir les résultats'}
          </Link>
          <ShareButton
            type="debat"
            id={id}
            title={title}
            sharesCount={sharesCount}
            size="sm"
            meta={{ pourPercent }}
          />
        </div>
      </div>
    </div>
  );
};

export default ArenaCard;
