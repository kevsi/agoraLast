"use client";

import React, { memo } from "react";
import Link from "next/link";

interface Zone {
  name: string;
  emoji: string;
  href: string;
  color: string;
}

interface MobileMenuProps {
  zones: Zone[];
  isOpen: boolean;
  onClose: () => void;
}

// Composant optimisé avec React.memo
const MobileMenu = memo(function MobileMenu({
  zones,
  isOpen,
  onClose,
}: MobileMenuProps) {
  const handleLinkClick = () => {
    onClose();
  };

  return (
    <div className={`overflow-hidden border-t border-line transition-all duration-300 ease-in-out lg:hidden ${isOpen ? "max-h-screen opacity-100" : "max-h-0 opacity-0"}`}>
      <nav className="flex flex-col gap-1 px-4 py-4">
        {zones.map((zone) => (
          <Link 
            key={zone.name} 
            href={zone.href} 
            onClick={handleLinkClick}
            scroll={true}
            className="flex items-center gap-3 rounded-sm px-4 py-3.5 transition-colors duration-200 hover:bg-surface-2"
          >
            <span aria-hidden="true" className={`size-1.5 rounded-full ${zone.color}`} />
            <span className="text-sm font-medium text-ink">{zone.name}</span>
          </Link>
        ))}
        <div className="mt-3 flex flex-col gap-2 border-t border-line pt-3">
          <Link 
            href="/auth/login" 
            onClick={handleLinkClick}
            className="rounded-sm px-4 py-3 text-sm font-medium text-ink-muted transition-colors duration-200 hover:bg-surface-2 hover:text-ink"
          >
            Connexion
          </Link>
          <Link 
            href="/auth/register" 
            onClick={handleLinkClick}
            className="rounded-sm bg-accent px-4 py-3 text-center text-sm font-semibold text-accent-ink transition-colors duration-200 hover:bg-accent/90"
          >
            Rejoindre
          </Link>
        </div>
      </nav>
    </div>
  );
});

export default MobileMenu;
