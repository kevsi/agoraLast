'use client';
import React from 'react';
import Link from 'next/link';
import { ArrowRight, BarChart3, Trophy, Route } from 'lucide-react';
import { buttonStyles } from '@/components/ui/button-styles';
import { SidebarPanel, SidebarLink } from './SidebarPanel';
import SidebarRail from './SidebarRail';

const LEVELS = [
  { label: 'Débutant', href: '/savoir/debutant', dot: 'bg-zone-place' },
  { label: 'Intermédiaire', href: '/savoir/intermediaire', dot: 'bg-zone-savoir' },
  { label: 'Avancé', href: '/savoir/avance', dot: 'bg-zone-avis' },
];

export const SavoirSidebar: React.FC = () => {
  return (
    <SidebarRail>
      <SidebarPanel title="Niveaux" icon={BarChart3}>
        <nav className="space-y-1">
          {LEVELS.map(level => (
            <SidebarLink key={level.href} {...level} />
          ))}
        </nav>
      </SidebarPanel>

      <SidebarPanel title="Mieux notés" icon={Trophy}>
        <p className="mb-3 text-sm text-ink-muted">
          Les tutoriels les plus appréciés par la communauté
        </p>
        <Link href="/savoir/top" className={buttonStyles('secondary', 'sm')}>
          Voir tous
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      </SidebarPanel>

      <SidebarPanel title="Parcours" icon={Route}>
        <p className="text-sm text-ink-muted">Suivez nos chemins d’apprentissage progressifs</p>
      </SidebarPanel>
    </SidebarRail>
  );
};

export default SavoirSidebar;
