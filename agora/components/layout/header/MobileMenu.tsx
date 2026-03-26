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
    <div className={`lg:hidden overflow-hidden transition-all duration-300 ease-in-out border-t border-white/[0.06] ${isOpen ? "max-h-screen opacity-100" : "max-h-0 opacity-0"}`}>
      <nav className="px-4 py-4 flex flex-col gap-1">
        {zones.map((zone) => (
          <Link 
            key={zone.name} 
            href={zone.href} 
            onClick={handleLinkClick}
            scroll={true}
            className="flex items-center gap-3 px-4 py-3.5 rounded-xl hover:bg-white/[0.06] transition-all duration-200"
          >
            <span className="text-xl">{zone.emoji}</span>
            <span className={`font-medium text-sm text-white`}>{zone.name}</span>
          </Link>
        ))}
        <div className="border-t border-white/[0.06] mt-3 pt-3 flex flex-col gap-2">
          <Link 
            href="/auth/login" 
            onClick={handleLinkClick}
            className="px-4 py-3 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-white/[0.06] transition-all duration-200"
          >
            Connexion
          </Link>
          <Link 
            href="/auth/register" 
            onClick={handleLinkClick}
            className="px-4 py-3 rounded-xl text-sm font-bold text-gray-950 bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-300 hover:to-yellow-400 text-center transition-all duration-200 shadow-lg shadow-yellow-400/20"
          >
            Rejoindre ✦
          </Link>
        </div>
      </nav>
    </div>
  );
});

export default MobileMenu;
