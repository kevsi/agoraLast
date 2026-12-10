import * as React from 'react';
import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export interface SidebarPanelProps {
  title: string;
  /** Icône `lucide-react` : remplace les emoji qui servaient de titre. */
  icon?: LucideIcon;
  className?: string;
  children: React.ReactNode;
}

/**
 * Panneau de barre latérale : une seule forme pour les six rails de section.
 * Aucune teinte propre au panneau — l'accent va au titre, la couleur aux pastilles.
 */
export function SidebarPanel({ title, icon: Icon, className, children }: SidebarPanelProps) {
  return (
    <Card className={cn('p-6', className)}>
      <h3 className="mb-4 flex items-center gap-2 text-h4 font-semibold text-ink">
        {Icon ? <Icon aria-hidden="true" className="size-4 text-accent" /> : null}
        {title}
      </h3>
      {children}
    </Card>
  );
}

export interface SidebarLinkProps {
  href: string;
  label: string;
  /** Pastille de couleur (tokens `bg-zone-*`) — une zone, une couleur. */
  dot?: string;
  description?: string;
}

/** Entrée de navigation d'un panneau : pastille de zone, libellé, description facultative. */
export function SidebarLink({ href, label, dot, description }: SidebarLinkProps) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2.5 rounded-sm px-3 py-2 text-sm text-ink-muted transition-colors duration-150 ease-out hover:bg-surface-2 hover:text-ink"
    >
      {dot ? <span aria-hidden="true" className={cn('size-1.5 shrink-0 rounded-full', dot)} /> : null}
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{label}</span>
        {description ? <span className="block text-xs text-ink-subtle">{description}</span> : null}
      </span>
    </Link>
  );
}
