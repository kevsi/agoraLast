import React from 'react';
import Link from 'next/link';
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
      className="block bg-gray-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-amber-500/30 hover:translate-y-[-6px] transition-all duration-500 group p-4 relative data-[zone=forum]:hover:shadow-amber-500/40"
      data-zone="forum"
    >
      <Link
        href={`/forum/${id}`}
        className="block"
      >
        <div className="absolute top-2 left-2 bg-amber-500 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1 group-hover:scale-110 transition-all duration-300">
          <span className="text-xs">🔥</span>
          Forum
        </div>
        <div className="pt-8">
          <h3 className="text-lg font-bold text-white mb-1 group-hover:text-amber-400 transition-colors duration-300">{title}</h3>
          {category && <span className="text-xs text-gray-400 mb-2 block group-hover:text-gray-300 transition-colors">{category}</span>}
          <p className="mt-2 text-sm text-gray-300 group-hover:text-gray-200 transition-colors">
            <span className="inline-flex items-center gap-1 group-hover:scale-110 transition-transform duration-300">
              👥 {participants} participants
            </span>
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

      <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-amber-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left rounded-full" />
    </div>
  );
};

export default DebatCard;
