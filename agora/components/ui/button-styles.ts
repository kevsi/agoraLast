import { cn } from '@/lib/utils';

/**
 * Classes de bouton réutilisables hors `<button>` (ex. `next/link`).
 * Ne modifie pas `components/ui/Button.tsx` (API existante conservée) :
 * ce module est la déclinaison « tokens » du système.
 */

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-accent-ink hover:bg-accent/90 active:bg-accent/80',
  secondary:
    'border border-line bg-surface-2 text-ink hover:border-line-strong hover:bg-surface-3',
  outline:
    'border border-line-strong bg-transparent text-ink hover:border-accent hover:text-accent',
  ghost: 'bg-transparent text-ink-muted hover:bg-surface-2 hover:text-ink',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-9 gap-1.5 px-3.5 text-xs',
  md: 'h-11 gap-2 px-5 text-sm',
  lg: 'h-[3.25rem] gap-2.5 px-7 text-sm',
};

const baseStyles =
  'inline-flex items-center justify-center whitespace-nowrap rounded-sm font-medium ' +
  'transition-colors duration-150 ease-out ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ' +
  'disabled:pointer-events-none disabled:opacity-45';

export function buttonStyles(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  className?: string,
): string {
  return cn(baseStyles, variantStyles[variant], sizeStyles[size], className);
}
