'use client';
import React from 'react';
import Link from 'next/link';
import { ArrowRight, Megaphone, Star, ShieldCheck } from 'lucide-react';
import { buttonStyles } from '@/components/ui/button-styles';
import { SidebarPanel, SidebarLink } from './SidebarPanel';
import SidebarRail from './SidebarRail';

const CATEGORIES = [
  { label: 'Emploi', href: '/place/emploi', dot: 'bg-zone-savoir' },
  { label: 'Vente', href: '/place/vente', dot: 'bg-zone-place' },
  { label: 'Collaboration', href: '/place/collaboration', dot: 'bg-zone-avis' },
  { label: 'Immobilier', href: '/place/immobilier', dot: 'bg-zone-forum' },
];

export const PlaceSidebar: React.FC = () => {
  return (
    <SidebarRail>
      <SidebarPanel title="Catégories" icon={Megaphone}>
        <nav className="space-y-1">
          {CATEGORIES.map(category => (
            <SidebarLink key={category.href} {...category} />
          ))}
        </nav>
      </SidebarPanel>

      <SidebarPanel title="Top vendeurs" icon={Star}>
        <p className="mb-3 text-sm text-ink-muted">Les annonceurs les mieux notés</p>
        <Link href="/place?sort=reputation" className={buttonStyles('secondary', 'sm')}>
          Découvrir
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      </SidebarPanel>

      <SidebarPanel title="Sécurité" icon={ShieldCheck}>
        <ul className="space-y-2 text-sm text-ink-muted">
          <li>Vérifiez la réputation</li>
          <li>Rendez-vous dans un lieu public</li>
          <li>Signalez les abus</li>
        </ul>
      </SidebarPanel>
    </SidebarRail>
  );
};

export default PlaceSidebar;
