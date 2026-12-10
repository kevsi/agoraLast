'use client';
import React from 'react';
import Link from 'next/link';
import { ArrowRight, LayoutGrid, Swords, Scale } from 'lucide-react';
import { buttonStyles } from '@/components/ui/button-styles';
import { SidebarPanel, SidebarLink } from './SidebarPanel';
import SidebarRail from './SidebarRail';

const CATEGORIES = [
  { label: 'Produits Tech', href: '/avis/produits', dot: 'bg-zone-avis' },
  { label: 'Culture', href: '/avis/culture', dot: 'bg-zone-forum' },
  { label: 'Services', href: '/avis/services', dot: 'bg-zone-savoir' },
];

export const AvisSidebar: React.FC = () => {
  return (
    <SidebarRail>
      <SidebarPanel title="Catégories" icon={LayoutGrid}>
        <nav className="space-y-1">
          {CATEGORIES.map(category => (
            <SidebarLink key={category.href} {...category} />
          ))}
        </nav>
      </SidebarPanel>

      <SidebarPanel title="Débats chauds" icon={Swords}>
        <p className="mb-3 text-sm text-ink-muted">Les confrontations les plus actives</p>
        <Link href="/avis/confrontations" className={buttonStyles('secondary', 'sm')}>
          Voir les débats
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      </SidebarPanel>

      <SidebarPanel title="Verdict" icon={Scale}>
        <p className="text-sm text-ink-muted">
          Votez sur le verdict du peuple sur les avis en confrontation
        </p>
      </SidebarPanel>
    </SidebarRail>
  );
};

export default AvisSidebar;
