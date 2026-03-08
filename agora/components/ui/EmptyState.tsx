'use client';

interface EmptyStateProps {
  emoji?: string;
  title: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export function EmptyState({
  emoji = '🔍',
  title,
  subtitle,
  ctaLabel,
  ctaHref,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="text-6xl mb-6">{emoji}</div>
      <h2 className="text-2xl font-bold text-white mb-2">{title}</h2>
      {subtitle && <p className="text-[#888] text-center max-w-md mb-6">{subtitle}</p>}
      {ctaLabel && ctaHref && (
        <a
          href={ctaHref}
          className="bg-yellow-400 text-[#030305] font-bold px-6 py-3 rounded-lg hover:translate-y-[-2px] transition-transform"
        >
          {ctaLabel}
        </a>
      )}
    </div>
  );
}
