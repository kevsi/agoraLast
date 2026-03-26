"use client";

import React, { memo } from "react";
import Link from "next/link";
import type { ZoneItem } from "@/config/navigation";
import ZoneDropdown from "./ZoneDropdown";

interface NavItemProps {
  zone: ZoneItem;
  isOpen: boolean;
  isActive: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

// Icône Chevron
const ChevronIcon = ({ isOpen }: { isOpen: boolean }) => (
  <svg
    className={`w-3.5 h-3.5 transition-all duration-300 ${isOpen ? "text-gray-300 rotate-180" : "text-gray-600"}`}
    fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
  </svg>
);

// Composant optimisé avec React.memo
const NavItem = memo(function NavItem({
  zone,
  isOpen,
  isActive,
  onMouseEnter,
  onMouseLeave,
}: NavItemProps) {
  return (
    <div
      key={zone.name}
      className="relative"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <Link
        href={zone.href}
        scroll={true}
        className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium tracking-wide focus:outline-none focus:ring-2 focus:ring-yellow-400/50 transition-all duration-200 ${isOpen ? "text-white bg-white/[0.08]" : "text-gray-400 hover:text-white hover:bg-white/[0.06]"}`}
        aria-expanded={isOpen}
        aria-haspopup="menu"
      >
        <span className="text-base">{zone.emoji}</span>
        <span>{zone.name}</span>
        {isActive && (
          <div className={`w-1.5 h-1.5 rounded-full ${zone.accent} animate-pulse`} />
        )}
        <ChevronIcon isOpen={isOpen} />
        <span className={`absolute bottom-1 left-4 right-4 h-[1.5px] rounded-full ${zone.accent} transition-all duration-300 ease-out origin-left ${isActive ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0"}`} />
      </Link>

      <ZoneDropdown
        zone={zone}
        open={isOpen}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      />
    </div>
  );
});

export default NavItem;
