'use client';
import React from 'react';
import { Compass, LifeBuoy } from 'lucide-react';
import { SidebarPanel, SidebarLink } from './SidebarPanel';
import SidebarRail from './SidebarRail';

const QUICK = [
  { label: 'Explorer', href: '/pulse', dot: 'bg-zone-pulse' },
  { label: 'Chercher', href: '/recherche', dot: 'bg-zone-savoir' },
  { label: 'Mon profil', href: '/profil', dot: 'bg-zone-avis' },
];

const RESSOURCES = [
  { label: 'Charte d’AGORA', href: '/charte' },
  { label: 'Nous contacter', href: '/contact' },
  { label: 'Mentions légales', href: '/mentions' },
];

export const DefaultSidebar: React.FC = () => {
  return (
    <SidebarRail>
      <SidebarPanel title="Accès rapide" icon={Compass}>
        <nav className="space-y-1">
          {QUICK.map(item => (
            <SidebarLink key={item.href} {...item} />
          ))}
        </nav>
      </SidebarPanel>

      <SidebarPanel title="Aide" icon={LifeBuoy}>
        <nav className="space-y-1">
          {RESSOURCES.map(item => (
            <SidebarLink key={item.href} {...item} />
          ))}
        </nav>
      </SidebarPanel>
    </SidebarRail>
  );
};

export default DefaultSidebar;
