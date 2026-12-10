'use client';
import React from 'react';
import Link from 'next/link';
import { ArrowRight, Flame, ClipboardList, Wind } from 'lucide-react';
import { buttonStyles } from '@/components/ui/button-styles';
import { SidebarPanel, SidebarLink } from './SidebarPanel';
import SidebarRail from './SidebarRail';

const SECTIONS = [
  { label: 'Arènes', href: '/forum/arenes', dot: 'bg-zone-pulse', description: 'Débats Pro/Contre' },
  { label: 'Discussions', href: '/forum/discussions', dot: 'bg-zone-savoir', description: 'Échanges libres' },
  { label: 'Hall of Fame', href: '/forum/hall-of-fame', dot: 'bg-zone-forum', description: 'Meilleurs posts' },
];

export const ForumSidebar: React.FC = () => {
  return (
    <SidebarRail>
      <SidebarPanel title="Sections" icon={Flame}>
        <nav className="space-y-1">
          {SECTIONS.map(section => (
            <SidebarLink key={section.href} {...section} />
          ))}
        </nav>
      </SidebarPanel>

      <SidebarPanel title="Chaos Board" icon={Wind}>
        <p className="mb-3 text-sm text-ink-muted">
          Votez pour le sujet que vous voulez traiter cette semaine
        </p>
        <Link href="/forum/chaos-board" className={buttonStyles('secondary', 'sm')}>
          Proposer un sujet
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      </SidebarPanel>

      <SidebarPanel title="Règles" icon={ClipboardList}>
        <ul className="space-y-2 text-xs text-ink-muted">
          <li>Respectez les autres</li>
          <li>Argumentez vos points</li>
          <li>Pas de spam ni de hors-sujet</li>
        </ul>
      </SidebarPanel>
    </SidebarRail>
  );
};

export default ForumSidebar;
