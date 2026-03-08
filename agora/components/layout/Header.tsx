"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

import SearchModal from "@/components/search/SearchModal";
import NotificationsPanel from "@/components/notifications/NotificationsPanel"; // replaces bell button


// ── Types ──────────────────────────────────────────────────────────────────
interface SubItem {
  emoji: string;
  label: string;
  description: string;
  href: string;
  tag?: string;
}

interface ZoneItem {
  name: string;
  href: string;
  color: string;
  accent: string;
  borderColor: string;
  emoji: string;
  subItems: SubItem[];
  featured: {
    title: string;
    description: string;
    cta: string;
    href: string;
    bg: string;
    emoji: string;
  };
}

// ── Data ───────────────────────────────────────────────────────────────────
const zones: ZoneItem[] = [
  {
    name: "Pulse",
    href: "/pulse",
    color: "text-red-400",
    accent: "bg-red-500",
    borderColor: "border-red-500/30",
    emoji: "⚡",
    subItems: [
      { emoji: "🌍", label: "Monde", description: "Actualités internationales en direct", href: "/pulse/monde" },
      { emoji: "💻", label: "Tech", description: "Innovations, IA et numérique", href: "/pulse/tech" },
      { emoji: "📈", label: "Économie", description: "Marchés, business et finances", href: "/pulse/economie" },
      { emoji: "🎭", label: "Culture", description: "Art, cinéma, musique et société", href: "/pulse/culture", tag: "Nouveau" },
    ],
    featured: {
      title: "Thermomètre de vérité",
      description: "La communauté note la fiabilité de chaque info en temps réel.",
      cta: "Voir les actus →",
      href: "/pulse",
      bg: "from-red-950 to-gray-950",
      emoji: "🌡️",
    },
  },
  {
    name: "Savoir",
    href: "/savoir",
    color: "text-blue-400",
    accent: "bg-blue-500",
    borderColor: "border-blue-500/30",
    emoji: "📚",
    subItems: [
      { emoji: "🔰", label: "Débutant", description: "Les bases pour bien démarrer", href: "/savoir/debutant" },
      { emoji: "⚙️", label: "Technique", description: "Dev, design, outils pro", href: "/savoir/technique" },
      { emoji: "🎯", label: "Guides pratiques", description: "Pas à pas concrets et efficaces", href: "/savoir/guides" },
      { emoji: "🏆", label: "Top tutos", description: "Les mieux notés par la communauté", href: "/savoir/top", tag: "Populaire" },
    ],
    featured: {
      title: "Progression communautaire",
      description: "Niveau de difficulté voté par ceux qui ont suivi le tuto.",
      cta: "Parcourir les tutos →",
      href: "/savoir",
      bg: "from-blue-950 to-gray-950",
      emoji: "📊",
    },
  },
  {
    name: "Avis",
    href: "/avis",
    color: "text-purple-400",
    accent: "bg-purple-500",
    borderColor: "border-purple-500/30",
    emoji: "💬",
    subItems: [
      { emoji: "📱", label: "Tech & Produits", description: "Tests et retours d'expérience", href: "/avis/produits" },
      { emoji: "🎬", label: "Culture", description: "Films, séries, jeux, livres", href: "/avis/culture" },
      { emoji: "🏢", label: "Services", description: "Avis sur les entreprises", href: "/avis/services" },
      { emoji: "⚔️", label: "Confrontations", description: "Deux auteurs, un seul sujet", href: "/avis/confrontations", tag: "Chaud" },
    ],
    featured: {
      title: "Verdict du peuple",
      description: "La communauté tranche quand deux avis s'affrontent.",
      cta: "Voir les débats →",
      href: "/avis",
      bg: "from-purple-950 to-gray-950",
      emoji: "⚖️",
    },
  },
  {
    name: "Place",
    href: "/place",
    color: "text-emerald-400",
    accent: "bg-emerald-500",
    borderColor: "border-emerald-500/30",
    emoji: "📢",
    subItems: [
      { emoji: "💼", label: "Emploi", description: "Offres et recherches d'emploi", href: "/place/emploi" },
      { emoji: "🛍️", label: "Vente", description: "Objets, services, créations", href: "/place/vente" },
      { emoji: "🤝", label: "Collaboration", description: "Projets et partenariats", href: "/place/collaboration" },
      { emoji: "🏠", label: "Immobilier", description: "Logements et colocations", href: "/place/immobilier" },
    ],
    featured: {
      title: "Réputation des annonceurs",
      description: "Chaque annonceur est noté par la communauté après échange.",
      cta: "Voir les annonces →",
      href: "/place",
      bg: "from-emerald-950 to-gray-950",
      emoji: "⭐",
    },
  },
  {
    name: "Forum",
    href: "/forum",
    color: "text-amber-400",
    accent: "bg-amber-500",
    borderColor: "border-amber-500/30",
    emoji: "🔥",
    subItems: [
      { emoji: "⚔️", label: "Arènes", description: "Débats structurés Pour / Contre", href: "/forum/arenes" },
      { emoji: "💡", label: "Chaos Board", description: "Propose le prochain sujet à traiter", href: "/forum/chaos-board", tag: "Nouveau" },
      { emoji: "🗣️", label: "Discussions libres", description: "Échanges ouverts sans modération stricte", href: "/forum/discussions" },
      { emoji: "🏅", label: "Hall of Fame", description: "Les meilleurs échanges du mois", href: "/forum/hall-of-fame" },
    ],
    featured: {
      title: "Chaos Board",
      description: "Votez pour le sujet que vous voulez voir traité cette semaine.",
      cta: "Proposer un sujet →",
      href: "/forum/chaos-board",
      bg: "from-amber-950 to-gray-950",
      emoji: "🌀",
    },
  },
];

// ── Dropdown ───────────────────────────────────────────────────────────────
function ZoneDropdown({
  zone,
  open,
  onMouseEnter,
  onMouseLeave,
}: {
  zone: ZoneItem;
  open: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}) {
  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      role="menu"
      aria-hidden={!open}
      className={`
        absolute top-full left-1/2 -translate-x-1/2 w-[calc(100vw-2rem)] md:w-[680px] max-w-[680px]
        bg-gray-950 border ${zone.borderColor} rounded-2xl shadow-2xl shadow-black/60
        grid grid-cols-[1fr_220px] overflow-hidden z-50
        transition-all duration-200 ease-out
        ${open
          ? "opacity-100 translate-y-1 pointer-events-auto"
          : "opacity-0 translate-y-3 pointer-events-none"
        }
      `}
    >
      {/* Left — sub items */}
      <div className="p-4 flex flex-col gap-1">
        <p className="text-xs font-black tracking-[0.2em] uppercase text-gray-600 px-3 mb-2">
          {zone.emoji} Catégories
        </p>
        {zone.subItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="flex items-start gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:bg-white/5 transition-colors group/item"
            role="menuitem"
          >
            <span className="text-xl mt-0.5 group-hover/item:scale-110 transition-transform" aria-hidden="true">
              {item.emoji}
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-gray-100">{item.label}</span>
                {item.tag && (
                  <span className={`text-[10px] font-black tracking-widest uppercase px-2 py-0.5 rounded-full ${zone.accent} text-white`}>
                    {item.tag}
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{item.description}</p>
            </div>
            <span className="text-gray-700 group-hover/item:text-gray-400 group-hover/item:translate-x-0.5 transition-all text-xs mt-1">
              →
            </span>
          </Link>
        ))}
      </div>

      {/* Right — featured */}
      <div className={`bg-gradient-to-b ${zone.featured.bg} p-5 flex flex-col justify-between border-l border-white/5`}>
        <div>
          <div className="text-4xl mb-3">{zone.featured.emoji}</div>
          <h4 className="text-sm font-black text-white mb-2 leading-tight">{zone.featured.title}</h4>
          <p className="text-xs text-gray-500 leading-relaxed">{zone.featured.description}</p>
        </div>
        <Link
          href={zone.featured.href}
          className={`mt-4 inline-flex items-center justify-center text-xs font-black tracking-wide px-4 py-2.5 rounded-xl ${zone.accent} text-white hover:opacity-90 transition-opacity`}
        >
          {zone.featured.cta}
        </Link>
      </div>
    </div>
  );
}

// ── Main Header ────────────────────────────────────────────────────────────
export default function Header() {
  const [openZone, setOpenZone] = useState<string | null>(null);
  const { user, logout, isAuthenticated } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = usePathname();

  // listen for global open-search events (keyboard shortcut)
  useEffect(() => {
    const handler = () => setSearchOpen(true);
    window.addEventListener("open-search", handler);
    return () => window.removeEventListener("open-search", handler);
  }, []);

  const getActiveZone = () => {
    if (pathname.startsWith('/pulse')) return 'Pulse';
    if (pathname.startsWith('/savoir')) return 'Savoir';
    if (pathname.startsWith('/avis')) return 'Avis';
    if (pathname.startsWith('/place')) return 'Place';
    if (pathname.startsWith('/forum')) return 'Forum';
    return null;
  };

  const activeZone = getActiveZone();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleResize = () => { if (window.innerWidth >= 1024) setMobileOpen(false); };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Délai de 80ms pour survivre au gap entre le trigger et le dropdown
  const handleEnter = useCallback((name: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenZone(name);
  }, []);

  const handleLeave = useCallback(() => {
    closeTimer.current = setTimeout(() => setOpenZone(null), 80);
  }, []);

  return (
    <>
      <header className={`sticky top-0 z-50 transition-all duration-500 ${scrolled ? "backdrop-blur-xl bg-gray-950/85 shadow-2xl shadow-black/50" : "bg-gray-950/60 backdrop-blur-sm"}`}>
        <div className="h-[1px] bg-gradient-to-r from-red-500/60 via-purple-500/60 via-blue-500/60 to-amber-400/60" />

      <div className="max-w-7xl mx-auto px-4 lg:px-6 flex items-center justify-between h-16">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-9 h-9 bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-xl flex items-center justify-center group-hover:scale-105 group-hover:rotate-3 transition-all duration-300 shadow-lg shadow-yellow-400/20">
            <span className="text-gray-950 font-black text-lg tracking-tight">A</span>
          </div>
          <span className="font-black text-2xl tracking-[0.12em] text-white/90 group-hover:text-yellow-400 transition-all duration-300 group-hover:tracking-[0.15em]">
            AGORA
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-0.5">
          {zones.map((zone) => {
            const isOpen = openZone === zone.name;
            return (
              <div
                key={zone.name}
                className="relative"
                onMouseEnter={() => handleEnter(zone.name)}
                onMouseLeave={handleLeave}
              >
                <Link
                  href={zone.href}
                  className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium tracking-wide focus:outline-none focus:ring-2 focus:ring-yellow-400/50 transition-all duration-200 ${isOpen ? "text-white bg-white/[0.08]" : "text-gray-400 hover:text-white hover:bg-white/[0.06]"}`}
                  aria-expanded={isOpen}
                  aria-haspopup="menu"
                >
                  <span className="text-base">{zone.emoji}</span>
                  <span>{zone.name}</span>
                  {activeZone === zone.name && (
                    <div className={`w-1.5 h-1.5 rounded-full ${zone.accent} animate-pulse`} />
                  )}
                  <svg
                    className={`w-3.5 h-3.5 transition-all duration-300 ${isOpen ? "text-gray-300 rotate-180" : "text-gray-600"}`}
                    fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                  <span className={`absolute bottom-1 left-4 right-4 h-[1.5px] rounded-full ${zone.accent} transition-all duration-300 ease-out origin-left ${activeZone === zone.name ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0"}`} />
                </Link>

                <ZoneDropdown
                  zone={zone}
                  open={isOpen}
                  onMouseEnter={() => handleEnter(zone.name)}
                  onMouseLeave={handleLeave}
                />
              </div>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="hidden lg:flex items-center gap-2">
          <button
            onClick={() => setSearchOpen(true)}
            aria-label="Ouvrir la recherche"
            title="Ctrl+K pour chercher"
            className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-500 hover:text-white hover:bg-white/[0.08] focus:outline-none focus:ring-2 focus:ring-yellow-400/50 transition-all duration-200 group"
          >
            <svg className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>

          <NotificationsPanel />
          <div className="w-px h-5 bg-gray-800/60" />
          {isAuthenticated ? (
            <div className="flex items-center gap-3 pl-1">
              <Link href="/profil" className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] hover:border-white/[0.15] focus-within:ring-2 focus-within:ring-yellow-400/50 transition-all duration-200">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-500 flex items-center justify-center text-gray-900 text-xs font-bold shadow-md" aria-hidden="true">
                  {user?.username?.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium text-white/90">{user?.username}</span>
              </Link>
              <button 
                onClick={logout}
                aria-label={`Déconnexion ${user?.username}`}
                className="text-sm font-medium text-gray-500 hover:text-white focus:outline-none focus:ring-2 focus:ring-yellow-400/50 rounded px-2 py-1.5 transition-all duration-200"
              >
                Déconnexion
              </button>
            </div>
          ) : (
            <>
              <Link href="/auth/login" className="text-sm font-medium text-gray-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-yellow-400/50 rounded px-3 py-2 transition-all duration-200">
                Connexion
              </Link>
              <Link href="/auth/register" className="bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-300 hover:to-yellow-400 focus:outline-none focus:ring-2 focus:ring-yellow-500/50 text-gray-950 text-sm font-bold tracking-wide px-5 py-2 rounded-full transition-all duration-200 shadow-lg shadow-yellow-400/20 hover:shadow-yellow-400/40">
                Rejoindre ✦
              </Link>
            </>
          )}
        </div>

        {/* Mobile burger */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="lg:hidden w-10 h-10 flex flex-col items-center justify-center gap-1.5 rounded-xl hover:bg-white/[0.08] transition-all duration-200"
          aria-label="Menu"
        >
          <span className={`block w-5 h-[2px] bg-gray-300 rounded-full transition-all duration-300 ${mobileOpen ? "rotate-45 translate-y-2" : ""}`} />
          <span className={`block w-5 h-[2px] bg-gray-300 rounded-full transition-all duration-300 ${mobileOpen ? "opacity-0" : ""}`} />
          <span className={`block w-5 h-[2px] bg-gray-300 rounded-full transition-all duration-300 ${mobileOpen ? "-rotate-45 -translate-y-2" : ""}`} />
        </button>
      </div>

      {/* Mobile Menu */}
      <div className={`lg:hidden overflow-hidden transition-all duration-300 ease-in-out border-t border-white/[0.06] ${mobileOpen ? "max-h-screen opacity-100" : "max-h-0 opacity-0"}`}>
        <nav className="px-4 py-4 flex flex-col gap-1">
          {zones.map((zone) => (
            <Link key={zone.name} href={zone.href} onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 px-4 py-3.5 rounded-xl hover:bg-white/[0.06] transition-all duration-200">
              <span className="text-xl">{zone.emoji}</span>
              <span className={`font-medium text-sm ${zone.color}`}>{zone.name}</span>
            </Link>
          ))}
          <div className="border-t border-white/[0.06] mt-3 pt-3 flex flex-col gap-2">
            <Link href="/login" onClick={() => setMobileOpen(false)}
              className="px-4 py-3 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-white/[0.06] transition-all duration-200">
              Connexion
            </Link>
            <Link href="/register" onClick={() => setMobileOpen(false)}
              className="px-4 py-3 rounded-xl text-sm font-bold text-gray-950 bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-300 hover:to-yellow-400 text-center transition-all duration-200 shadow-lg shadow-yellow-400/20">
              Rejoindre ✦
            </Link>
          </div>
        </nav>
      </div>
    </header>

    {/* modal placed outside header element so it layers correctly */}
    <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
  </>
);
}