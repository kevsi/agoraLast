"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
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
  { name: 'Pulse', emoji: '⚡', href: '/pulse', color: 'bg-zone-pulse' },
  { name: 'Savoir', emoji: '📚', href: '/savoir', color: 'bg-zone-savoir' },
  { name: 'Avis', emoji: '💬', href: '/avis', color: 'bg-zone-avis' },
  { name: 'Place', emoji: '🏪', href: '/place', color: 'bg-zone-place' },
  { name: 'Forum', emoji: '💭', href: '/forum', color: 'bg-zone-forum' },
];

// ── Icônes ─────────────────────────────────────────────────────────────────
const SearchButton = ({ onClick }: { onClick: () => void }) => (
  <button
    onClick={onClick}
    aria-label="Ouvrir la recherche"
    title="Ctrl+K pour chercher"
    className="flex size-9 items-center justify-center rounded-sm text-ink-subtle transition-colors duration-200 hover:bg-surface-2 hover:text-ink focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent group"
  >
    <svg className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  </button>
);

const MobileBurger = ({ isOpen, onClick }: { isOpen: boolean; onClick: () => void }) => (
  <button
    onClick={onClick}
    className="flex size-10 flex-col items-center justify-center gap-1.5 rounded-sm transition-colors duration-200 hover:bg-surface-2 lg:hidden"
    aria-label="Menu"
  >
    <span className={`h-0.5 w-6 bg-ink-muted transition-all duration-300 ${isOpen ? 'rotate-45 translate-y-2' : ''}`} />
    <span className={`h-0.5 w-6 bg-ink-muted transition-all duration-300 ${isOpen ? 'opacity-0' : ''}`} />
    <span className={`h-0.5 w-6 bg-ink-muted transition-all duration-300 ${isOpen ? '-rotate-45 -translate-y-2' : ''}`} />
  </button>
);

// ── Composant Header ─────────────────────────────────────────────────────────
export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openZone, setOpenZone] = useState<string | null>(null);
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
      <header className={`sticky top-0 z-50 border-b border-line transition-colors duration-300 ${scrolled ? "bg-bg/90 backdrop-blur-xl" : "bg-bg/70 backdrop-blur-sm"}`}>
        <div className="h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent" />

        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 lg:px-6">
          {/* Logo */}
          <Link href="/" className="group flex shrink-0 items-center gap-2.5">
            <span className="font-wordmark text-2xl tracking-[0.14em] text-ink transition-colors duration-300 group-hover:text-accent">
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
            <div className="h-5 w-px bg-line" />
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
        className={`relative flex items-center gap-2 rounded-sm px-3.5 py-2.5 text-sm font-medium tracking-wide transition-colors duration-200 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${isOpen ? "bg-surface-2 text-ink" : "text-ink-muted hover:bg-surface-2 hover:text-ink"}`}
        aria-expanded={isOpen}
        aria-haspopup="menu"
      >
        <span>{zone.name}</span>
        {isActive && (
          <span className={`size-1.5 rounded-full ${zone.color}`} />
        )}
        <ChevronIcon isOpen={isOpen} />
        <span className={`absolute inset-x-3.5 bottom-1 h-[1.5px] origin-left rounded-full ${zone.color} transition-all duration-300 ease-out ${isActive ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0"}`} />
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
      className="absolute left-0 top-full z-50 mt-1 w-56 overflow-hidden rounded-md border border-line bg-surface-1/95 shadow-lg backdrop-blur-xl"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="p-1.5">
        {subzones.map((subzone) => (
          <Link
            key={subzone.href}
            href={subzone.href}
            className="block rounded-xs px-3 py-2 text-sm text-ink-muted transition-colors duration-150 hover:bg-surface-2 hover:text-ink"
          >
            {subzone.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
