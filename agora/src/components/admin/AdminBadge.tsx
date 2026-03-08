'use client';

type BadgeType = 'red' | 'green' | 'blue' | 'orange' | 'gray' | 'gold';

const BADGE_COLORS: Record<BadgeType, { bg: string; text: string }> = {
  red: { bg: '#fef2f2', text: '#ef4444' },
  green: { bg: '#f0fdf4', text: '#22c55e' },
  blue: { bg: '#eff6ff', text: '#3b82f6' },
  orange: { bg: '#fff7ed', text: '#f59e0b' },
  gray: { bg: '#f3f4f6', text: '#6b7280' },
  gold: { bg: '#fef3c7', text: '#d97706' },
};

interface AdminBadgeProps {
  type: BadgeType;
  label: string;
  size?: 'sm' | 'md';
}

export default function AdminBadge({ type, label, size = 'md' }: AdminBadgeProps) {
  const colors = BADGE_COLORS[type];
  const padding = size === 'sm' ? '2px 8px' : '4px 10px';
  const fontSize = size === 'sm' ? '10px' : '11px';

  return (
    <span
      style={{
        display: 'inline-block',
        padding,
        borderRadius: '99px',
        fontSize,
        fontWeight: 700,
        background: colors.bg,
        color: colors.text,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </span>
  );
}
