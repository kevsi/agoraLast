import React from 'react';
import Link from 'next/link';
import { Flame, Users } from 'lucide-react';
import ShareButton from '@/components/ui/ShareButton';

export interface DebatCardProps {
  title: string;
  id: string;
  participants?: number;
  category?: string;
  sharesCount?: number;
  pourPercent?: number;
}

export const DebatCard: React.FC<DebatCardProps> = ({
  title,
  id,
  participants = 0,
  category,
  sharesCount = 0,
  pourPercent,
}) => {
  return (
    <div
      className="group relative block overflow-hidden rounded-md border border-line bg-surface-1 p-4 transition-colors duration-200 ease-out hover:border-line-strong"
      data-zone="forum"
    >
      <Link
        href={`/forum/${id}`}
        className="block"
      >
        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-zone-forum px-2 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-bg">
          <Flame aria-hidden="true" className="size-3" />
          Forum
        </span>
        <div className="pt-8">
          <h3 className="mb-1 text-h4 font-semibold text-ink transition-colors duration-150 group-hover:text-accent">{title}</h3>
          {category && <span className="mb-2 block text-xs text-ink-subtle">{category}</span>}
          <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-ink-muted">
            <Users aria-hidden="true" className="size-4" />
            {participants} participants
          </p>
        </div>
      </Link>

      {/* Actions footer */}
      <div className="mt-4 flex items-center justify-between gap-2">
        <div />
        <ShareButton
          type="debat"
          id={id}
          title={title}
          sharesCount={sharesCount}
          size="sm"
          meta={{ pourPercent }}
        />
      </div>

      <div className="absolute bottom-0 left-4 right-4 h-0.5 origin-left scale-x-0 rounded-full bg-zone-forum transition-transform duration-500 group-hover:scale-x-100" />
    </div>
  );
};

export default DebatCard;
