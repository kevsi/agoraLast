/**
 * Configuration de la navigation - Types et données des zones
 */

// ── Types ──────────────────────────────────────────────────────────────────
export interface SubItem {
  emoji: string;
  label: string;
  description: string;
  href: string;
  tag?: string;
}

export interface ZoneItem {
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

// ── Données ───────────────────────────────────────────────────────────────
export const ZONES: ZoneItem[] = [
  {
    name: "Explorer",
    href: "/articles",
    color: "text-yellow-400",
    accent: "bg-yellow-500",
    borderColor: "border-yellow-500/30",
    emoji: "🔍",
    subItems: [
      { emoji: "📰", label: "Actualités", description: "Toutes les news du web", href: "/articles?category=ACTUALITES" },
      { emoji: "📚", label: "Tutoriels", description: "Guides et how-to", href: "/articles?category=TUTORIELS" },
      { emoji: "🎬", label: "Avis", description: "Critiques culturelles", href: "/articles?category=AVIS" },
      { emoji: "🏠", label: "Annonces", description: "Immobilier & Emploi", href: "/articles?category=ANNONCES" },
    ],
    featured: {
      title: "Tous les articles",
      description: "Explorez l'intégralité du contenu d'Agora filtré par catégorie, zone ou source.",
      cta: "Explorer →",
      href: "/articles",
      bg: "from-yellow-950 to-gray-950",
      emoji: "🌐",
    },
  },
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
      description: "Niveau de difficulté voted par ceux qui ont suivi le tuto.",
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
