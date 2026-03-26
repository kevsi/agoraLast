"use client";

import React, { useState } from 'react';
import Link from 'next/link';

const links = [
  { label: 'Explorer', href: '/articles' },
  { label: 'Pulse', href: '/pulse' },
  { label: 'Savoir', href: '/savoir' },
  { label: 'Avis', href: '/avis' },
  { label: 'Place', href: '/place' },
  { label: 'Forum', href: '/forum' },
];

export const MobileMenu: React.FC = () => {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <button
        onClick={() => setOpen(!open)}
        className="text-gray-200 p-2 focus:outline-none"
      >
        ☰
      </button>
      {open && (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-40">
          <div className="bg-gray-900 w-64 h-full p-4">
            <button
              onClick={() => setOpen(false)}
              className="text-gray-200 mb-4"
            >
              ×
            </button>
            <nav className="flex flex-col space-y-2">
              {links.map((l) => (
                <Link 
                  key={l.href} 
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="text-white text-lg font-semibold"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </div>
  );
};

export default MobileMenu;
