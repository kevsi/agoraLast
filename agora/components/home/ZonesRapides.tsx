import React from 'react';
import Link from 'next/link';

const zones = [
  { label: 'Pulse', href: '/pulse', color: 'bg-red-500' },
  { label: 'Savoir', href: '/savoir', color: 'bg-blue-500' },
  { label: 'Avis', href: '/avis', color: 'bg-purple-500' },
  { label: 'Place', href: '/place', color: 'bg-emerald-500' },
  { label: 'Forum', href: '/forum', color: 'bg-amber-500' },
];

export const ZonesRapides: React.FC = () => {
  return (
    <div className="flex justify-center gap-4 flex-wrap py-8">
      {zones.map((z) => (
        <Link 
          key={z.href} 
          href={z.href}
          className={`px-4 py-2 rounded-lg text-white font-semibold ${z.color} hover:opacity-90 transition`}
        >
          {z.label}
        </Link>
      ))}
    </div>
  );
};

export default ZonesRapides;
