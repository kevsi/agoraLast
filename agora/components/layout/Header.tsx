"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { bastore } from '@/lib/fonts';
import SearchModal from '@/components/search/SearchModal';
import NotificationsPanel from '@/components/notifications/NotificationsPanel';
import AuthButtons from '@/components/layout/header/AuthButtons';
import MobileMenu from '@/components/layout/header/MobileMenu';

// ── Types ─────────────────────────────────────────────────────────────────
interface Zone {
  name: string;
  emoji: string;
  href: string;
  color: string;
}

// ── Configuration ────────────────────────────────────────────────────────────
const ZONES: Zone[] = [
  { name: 'Pulse', emoji: '⚡', href: '/pulse', color: 'from-yellow-400 to-amber-500' },
  { name: 'Savoir', emoji: '📚', href: '/savoir', color: 'from-blue-400 to-cyan-500' },
  { name: 'Avis', emoji: '💬', href: '/avis', color: 'from-purple-400 to-pink-500' },
  { name: 'Place', emoji: '🏪', href: '/place', color: 'from-green-400 to-emerald-500' },
  { name: 'Forum', emoji: '💭', href: '/forum', color: 'from-orange-400 to-red-500' },
];

// ── Icônes ─────────────────────────────────────────────────────────────────
const SearchButton = ({ onClick }: { onClick: () => void }) => (
  <button
    onClick={onClick}
    aria-label="Ouvrir la recherche"
    title="Ctrl+K pour chercher"
    className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-500 hover:text-white hover:bg-white/[0.08] focus:outline-none focus:ring-2 focus:ring-yellow-400/50 transition-all duration-200 group"
  >
    <svg className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  </button>
);

const MobileBurger = ({ isOpen, onClick }: { isOpen: boolean; onClick: () => void }) => (
  <button
    onClick={onClick}
    className="lg:hidden w-10 h-10 flex flex-col items-center justify-center gap-1.5 rounded-xl hover:bg-white/[0.08] transition-all duration-200"
    aria-label="Menu"
  >
    <span className={`w-6 h-0.5 bg-gray-400 transition-all duration-300 ${isOpen ? 'rotate-45 translate-y-2' : ''}`} />
    <span className={`w-6 h-0.5 bg-gray-400 transition-all duration-300 ${isOpen ? 'opacity-0' : ''}`} />
    <span className={`w-6 h-0.5 bg-gray-400 transition-all duration-300 ${isOpen ? '-rotate-45 -translate-y-2' : ''}`} />
  </button>
);

// ── Composant Header ─────────────────────────────────────────────────────────
export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openZone, setOpenZone] = useState<string | null>('Pulse');
  const [activeZone, setActiveZone] = useState<string>('Pulse');
  
  const router = useRouter();
  const pathname = usePathname();
  const headerRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // ── Effets ───────────────────────────────────────────────────────────────
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const currentZone = ZONES.find(zone => pathname.startsWith(zone.href))?.name || '';
    setActiveZone(currentZone);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenZone(null);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleEnter = (zoneName: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setOpenZone(zoneName);
  };

  const handleLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setOpenZone(null);
    }, 150);
  };

  const handleMobileToggle = () => setMobileOpen((v) => !v);
  const handleMobileClose = () => setMobileOpen(false);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <>
      <header className={`sticky top-0 z-50 transition-all duration-500 ${scrolled ? "backdrop-blur-xl bg-gray-950/85 shadow-2xl shadow-black/50" : "bg-gray-950/60 backdrop-blur-sm"}`}>
        <div className="h-[1px] bg-gradient-to-r from-red-500/60 via-purple-500/60 via-blue-500/60 to-amber-400/60" />

        <div className="max-w-7xl mx-auto px-4 lg:px-6 flex items-center justify-between h-16">
          {/* Logo avec police Bastore */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <span className={`font-black text-2xl tracking-[0.12em] text-white/90 group-hover:text-yellow-400 transition-all duration-300 group-hover:tracking-[0.15em] ${bastore.variable}`}>
              AGORA
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-0.5">
            {ZONES.map((zone) => (
              <NavItem
                key={zone.name}
                zone={zone}
                isOpen={openZone === zone.name}
                isActive={activeZone === zone.name}
                onMouseEnter={() => handleEnter(zone.name)}
                onMouseLeave={handleLeave}
              />
            ))}
          </nav>

          {/* Right actions */}
          <div className="hidden lg:flex items-center gap-2">
            <SearchButton onClick={() => setSearchOpen(true)} />
            <NotificationsPanel />
            <div className="w-px h-5 bg-gray-800/60" />
            <AuthButtons />
          </div>

          {/* Mobile burger */}
          <MobileBurger isOpen={mobileOpen} onClick={handleMobileToggle} />
        </div>

        {/* Mobile Menu */}
        <MobileMenu zones={ZONES} isOpen={mobileOpen} onClose={handleMobileClose} />
      </header>

      {/* Modal placed outside header element so it layers correctly */}
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

// ── Composant NavItem ────────────────────────────────────────────────────────────
function NavItem({ 
  zone, 
  isOpen, 
  isActive, 
  onMouseEnter, 
  onMouseLeave 
}: { 
  zone: Zone; 
  isOpen: boolean; 
  isActive: boolean; 
  onMouseEnter: () => void; 
  onMouseLeave: () => void; 
}) {
  const router = useRouter();
  const pathname = usePathname();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    router.push(zone.href);
  };

  const ChevronIcon = ({ isOpen }: { isOpen: boolean }) => (
    <svg
      className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );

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
          <div className={`w-1.5 h-1.5 rounded-full ${zone.color} animate-pulse`} />
        )}
        <ChevronIcon isOpen={isOpen} />
        <span className={`absolute bottom-1 left-4 right-4 h-[1.5px] rounded-full ${zone.color} transition-all duration-300 ease-out origin-left ${isActive ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0"}`} />
      </Link>

      <ZoneDropdown
        zone={zone}
        open={isOpen}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      />
    </div>
  );
}

// ── Composant ZoneDropdown ───────────────────────────────────────────────────────
function ZoneDropdown({ 
  zone, 
  open, 
  onMouseEnter, 
  onMouseLeave 
}: { 
  zone: Zone; 
  open: boolean; 
  onMouseEnter: () => void; 
  onMouseLeave: () => void; 
}) {
  const router = useRouter();

  const getSubzones = (zoneName: string) => {
    switch (zoneName) {
      case 'Pulse':
        return [
          { name: 'Tech', href: '/pulse/tech' },
          { name: 'Monde', href: '/pulse/monde' },
          { name: 'Économie', href: '/pulse/economie' },
          { name: 'Culture', href: '/pulse/culture' },
        ];
      case 'Savoir':
        return [
          { name: 'Guides', href: '/savoir/guides' },
          { name: 'Technique', href: '/savoir/technique' },
          { name: 'Débutant', href: '/savoir/debutant' },
        ];
      case 'Avis':
        return [
          { name: 'Services', href: '/avis/services' },
          { name: 'Produits', href: '/avis/produits' },
          { name: 'Culture', href: '/avis/culture' },
          { name: 'Confrontations', href: '/avis/confrontations' },
        ];
      case 'Place':
        return [
          { name: 'Emploi', href: '/place/emploi' },
          { name: 'Immobilier', href: '/place/immobilier' },
          { name: 'Vente', href: '/place/vente' },
          { name: 'Collaboration', href: '/place/collaboration' },
        ];
      case 'Forum':
        return [
          { name: 'Discussions', href: '/forum/discussions' },
          { name: 'Arènes', href: '/forum/arenes' },
          { name: 'Chaos Board', href: '/chaos-board' },
          { name: 'Hall of Fame', href: '/hall-of-fame' },
        ];
      default:
        return [];
    }
  };

  const subzones = getSubzones(zone.name);

  if (!open || subzones.length === 0) return null;

  return (
    <div
      className="absolute top-full left-0 mt-1 w-56 bg-gray-900/95 backdrop-blur-xl border border-gray-800/50 rounded-xl shadow-2xl shadow-black/50 overflow-hidden z-50"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="p-2">
        {subzones.map((subzone) => (
          <Link
            key={subzone.href}
            href={subzone.href}
            className="block px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/[0.08] rounded-lg transition-all duration-200"
          >
            {subzone.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
