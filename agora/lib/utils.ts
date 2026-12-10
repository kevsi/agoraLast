/**
 * Format a date as relative time (e.g., "Il y a 2min", "Il y a 3h", "Il y a 5j", "12 mars 2026")
 */
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Compose des classes Tailwind en résolvant les conflits (convention shadcn/ui). */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function dateRelative(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) return 'À l\'instant';
  if (diffMin < 60) return `Il y a ${diffMin}min`;
  if (diffHour < 24) return `Il y a ${diffHour}h`;
  if (diffDay < 7) return `Il y a ${diffDay}j`;

  // Fallback to full date
  return date.toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Format large numbers as short notation (1.2K, 34K, 1.2M)
 */
export function formatNumber(n: number): string {
  if (n >= 1_000_000) {
    return (n / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
  }
  if (n >= 1_000) {
    return (n / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
  }
  return n.toString();
}

/**
 * Truncate text to max length with ellipsis
 */
export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return text.substring(0, max) + '...';
}

export function slugify(text: string): string {
  return text
    .toString()
    .normalize('NFD')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .toLowerCase()
    .trim();
}

/**
 * Get zone color by zone ID
 */
export function getZoneColor(zone: string): string {
  const colors: Record<string, string> = {
    pulse: '#ef4444',
    savoir: '#3b82f6',
    avis: '#8b5cf6',
    place: '#22c55e',
    forum: '#f59e0b',
  };
  return colors[zone] || '#facc15';
}

/**
 * Get zone emoji by zone ID
 */
export function getZoneEmoji(zone: string): string {
  const emojis: Record<string, string> = {
    pulse: '📰',
    savoir: '📚',
    avis: '⭐',
    place: '🏠',
    forum: '🔥',
  };
  return emojis[zone] || '🔗';
}
