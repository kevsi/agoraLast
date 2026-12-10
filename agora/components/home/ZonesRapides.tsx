import React from 'react';
import Link from 'next/link';

const zones = [
  { label: 'Pulse', href: '/pulse', tone: 'border-zone-pulse/40 bg-zone-pulse/10' },
  { label: 'Savoir', href: '/savoir', tone: 'border-zone-savoir/40 bg-zone-savoir/10' },
  { label: 'Avis', href: '/avis', tone: 'border-zone-avis/40 bg-zone-avis/10' },
  { label: 'Place', href: '/place', tone: 'border-zone-place/40 bg-zone-place/10' },
  { label: 'Forum', href: '/forum', tone: 'border-zone-forum/40 bg-zone-forum/10' },
];

export const ZonesRapides: React.FC = () => {
  return (
    <div className="flex flex-wrap justify-center gap-4 py-8">
      {zones.map((z) => (
        <Link
          key={z.href}
          href={z.href}
          className={`rounded-sm border px-4 py-2 text-sm font-semibold text-ink transition-colors duration-150 hover:border-accent hover:text-accent ${z.tone}`}
        >
          {z.label}
        </Link>
      ))}
    </div>
  );
};

export default ZonesRapides;
