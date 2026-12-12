import { Injectable } from '@nestjs/common';

export interface ZoneMapping {
  zone: string;
  category: string;
  favicon: string;
  defaultImage: string;
}

// ══════════════════════════════════════════════════════════════════════════════
// CATÉGORIES STRICTES — 4 catégories pour séparer les flux
// ══════════════════════════════════════════════════════════════════════════════
export const CATEGORIES = {
  ACTUALITES: 'ACTUALITES',
  TUTORIELS: 'TUTORIELS',
  ANNONCES: 'ANNONCES',
  AVIS: 'AVIS',
} as const;

export type Category = (typeof CATEGORIES)[keyof typeof CATEGORIES];

// ══════════════════════════════════════════════════════════════════════════════
// SOURCES PAR CATÉGORIE — mapping strict sourceName → category
// ══════════════════════════════════════════════════════════════════════════════
const SOURCE_TO_CATEGORY: Record<string, string> = {
  // ── ACTUALITÉS (Page Pulse) ─────────────────────────────────────────────
  // French mainstream media
  'Le Monde': CATEGORIES.ACTUALITES,
  'Le Figaro': CATEGORIES.ACTUALITES,
  'Le Figaro.fr': CATEGORIES.ACTUALITES,
  'France 24': CATEGORIES.ACTUALITES,
  'France Info': CATEGORIES.ACTUALITES,
  'BFM TV': CATEGORIES.ACTUALITES,
  LCI: CATEGORIES.ACTUALITES,
  '20 Minutes': CATEGORIES.ACTUALITES,
  'Ouest France': CATEGORIES.ACTUALITES,
  RFI: CATEGORIES.ACTUALITES,
  Reuters: CATEGORIES.ACTUALITES,
  'Courrier International': CATEGORIES.ACTUALITES,
  Euronews: CATEGORIES.ACTUALITES,
  'AP News': CATEGORIES.ACTUALITES,
  'Deutsche Welle': CATEGORIES.ACTUALITES,
  'Al Jazeera': CATEGORIES.ACTUALITES,
  'BBC News': CATEGORIES.ACTUALITES,

  // International news
  NewsAPI: CATEGORIES.ACTUALITES,

  // ── TUTORIELS (Page Savoir) ───────────────────────────────────────────────
  // Tech tutorials & DIY
  WikiHow: CATEGORIES.TUTORIELS,
  Instructables: CATEGORIES.TUTORIELS,
  iFixit: CATEGORIES.TUTORIELS,

  // Tech news (also categorized as actualites but from tech sources)
  // These will be mapped to ACTUALITES since they're news, not tutorials
  TechCrunch: CATEGORIES.ACTUALITES,
  'The Verge': CATEGORIES.ACTUALITES,
  'Ars Technica': CATEGORIES.ACTUALITES,
  '01net': CATEGORIES.ACTUALITES,
  Numerama: CATEGORIES.ACTUALITES,
  Clubic: CATEGORIES.ACTUALITES,
  Korben: CATEGORIES.ACTUALITES,
  'Journal du Geek': CATEGORIES.ACTUALITES,
  'Hacker News': CATEGORIES.ACTUALITES,
  'Futura Sciences': CATEGORIES.ACTUALITES, // Will be reclassified based on content

  // ── ANNONCES (Page Place Immobilier/Job) ─────────────────────────────────
  SeLoger: CATEGORIES.ANNONCES,
  PAP: CATEGORIES.ANNONCES,
  'Le Figaro Immobilier': CATEGORIES.ANNONCES,
  Cadremploi: CATEGORIES.ANNONCES,
  'Welcome to the Jungle': CATEGORIES.ANNONCES,
  Monster: CATEGORIES.ANNONCES,
  RegionsJob: CATEGORIES.ANNONCES,
  'Le Bon Coin': CATEGORIES.ANNONCES,

  // ── AVIS (Page Culture) ──────────────────────────────────────────────────
  // These sources can publish BOTH news and reviews, so we need content-based classification
  AlloCiné: CATEGORIES.AVIS,
  'Jeuxvideo.com': CATEGORIES.AVIS,
  'Slate.fr': CATEGORIES.AVIS,
  'Les Inrocks': CATEGORIES.AVIS,
  "L'Équipe": CATEGORIES.AVIS,
  'RMC Sport': CATEGORIES.AVIS,
  Eurosport: CATEGORIES.AVIS,

  // Forum/Community (not mapped to strict categories - will use default)
  'Reddit France': CATEGORIES.ACTUALITES,
};

@Injectable()
export class ZoneMapperService {
  // ═══════════════════════════════════════════════════════════════════════════
  // ZONE MAP — Source → zone + sub-category (for UI display)
  // ═══════════════════════════════════════════════════════════════════════════
  private readonly ZONE_MAP: Record<
    string,
    { zone: string; category: string }
  > = {
    // French mainstream media → pulse/actualite
    'Le Monde': { zone: 'pulse', category: 'actualite' },
    'Le Figaro': { zone: 'pulse', category: 'actualite' },
    'Le Figaro.fr': { zone: 'pulse', category: 'actualite' },
    'France 24': { zone: 'pulse', category: 'actualite' },
    'France Info': { zone: 'pulse', category: 'actualite' },
    'BFM TV': { zone: 'pulse', category: 'actualite' },
    LCI: { zone: 'pulse', category: 'actualite' },
    '20 Minutes': { zone: 'pulse', category: 'actualite' },
    'Ouest France': { zone: 'pulse', category: 'actualite' },
    RFI: { zone: 'pulse', category: 'actualite' },
    Reuters: { zone: 'pulse', category: 'actualite' },
    'Courrier International': { zone: 'pulse', category: 'actualite' },
    Euronews: { zone: 'pulse', category: 'actualite' },
    'AP News': { zone: 'pulse', category: 'actualite' },
    'Deutsche Welle': { zone: 'pulse', category: 'actualite' },
    'Al Jazeera': { zone: 'pulse', category: 'actualite' },
    'BBC News': { zone: 'pulse', category: 'actualite' },
    NewsAPI: { zone: 'pulse', category: 'actualite' },

    // Tech media → pulse/tech (ACTUALITES category)
    TechCrunch: { zone: 'pulse', category: 'tech' },
    'The Verge': { zone: 'pulse', category: 'tech' },
    'Ars Technica': { zone: 'pulse', category: 'tech' },
    '01net': { zone: 'pulse', category: 'tech' },
    Numerama: { zone: 'pulse', category: 'tech' },
    Clubic: { zone: 'pulse', category: 'tech' },
    Korben: { zone: 'pulse', category: 'tech' },
    'Journal du Geek': { zone: 'pulse', category: 'tech' },
    'Hacker News': { zone: 'pulse', category: 'tech' },

    // Lifestyle → avis/culture (AVIS category)
    // Note: Content-based classification may override this to ACTUALITES
    AlloCiné: { zone: 'avis', category: 'cinema' },
    'Jeuxvideo.com': { zone: 'avis', category: 'gaming' },
    "L'Équipe": { zone: 'avis', category: 'sport' },
    'RMC Sport': { zone: 'avis', category: 'sport' },
    Eurosport: { zone: 'avis', category: 'sport' },
    'Slate.fr': { zone: 'avis', category: 'opinion' },
    'Les Inrocks': { zone: 'avis', category: 'culture' },

    // Science → savoir/science (TUTORIELS category - for learning)
    'Futura Sciences': { zone: 'savoir', category: 'science' },

    // Forum → forum/debat
    'Reddit France': { zone: 'forum', category: 'debat' },

    // TUTORIELS — DIY, Repair, How-to
    WikiHow: { zone: 'savoir', category: 'technique' },
    Instructables: { zone: 'savoir', category: 'technique' },
    iFixit: { zone: 'savoir', category: 'technique' },

    // ANNONCES — Immobilier & Emploi
    SeLoger: { zone: 'place', category: 'immobilier' },
    PAP: { zone: 'place', category: 'immobilier' },
    'Le Figaro Immobilier': { zone: 'place', category: 'immobilier' },
    Cadremploi: { zone: 'place', category: 'emploi' },
    'Welcome to the Jungle': { zone: 'place', category: 'emploi' },
    Monster: { zone: 'place', category: 'emploi' },
    RegionsJob: { zone: 'place', category: 'emploi' },
    'Le Bon Coin': { zone: 'place', category: 'annonce' },
  };

  private readonly FAVICON_MAP: Record<string, string> = {
    'Le Monde': 'https://www.lemonde.fr/favicon.ico',
    'Le Figaro': 'https://www.lefigaro.fr/favicon.ico',
    'France 24': 'https://www.france24.com/favicon.ico',
    'BBC News': 'https://www.bbc.co.uk/favicon.ico',
    TechCrunch: 'https://techcrunch.com/favicon.ico',
    'The Verge': 'https://www.theverge.com/favicon.ico',
    'France Info': 'https://www.francetvinfo.fr/favicon.ico',
    'BFM TV': 'https://www.bfmtv.com/favicon.ico',
    LCI: 'https://www.lci.fr/favicon.ico',
    '20 Minutes': 'https://www.20minutes.fr/favicon.ico',
    'Ouest France': 'https://www.ouest-france.fr/favicon.ico',
    RFI: 'https://www.rfi.fr/favicon.ico',
    Reuters: 'https://www.reuters.com/favicon.ico',
    'Courrier International':
      'https://www.courrier-international.com/favicon.ico',
    Euronews: 'https://www.euronews.com/favicon.ico',
    'AP News': 'https://apnews.com/favicon.ico',
    'Deutsche Welle': 'https://www.dw.com/favicon.ico',
    'Al Jazeera': 'https://www.aljazeera.com/favicon.ico',
    'Ars Technica': 'https://arstechnica.com/favicon.ico',
    '01net': 'https://www.01net.com/favicon.ico',
    Numerama: 'https://www.numerama.com/favicon.ico',
    Clubic: 'https://www.clubic.com/favicon.ico',
    Korben: 'https://korben.info/favicon.ico',
    'Journal du Geek': 'https://www.journaldugeek.com/favicon.ico',
    'Hacker News': 'https://news.ycombinator.com/favicon.ico',
    AlloCiné: 'https://www.allocine.fr/favicon.ico',
    'Jeuxvideo.com': 'https://www.jeuxvideo.com/favicon.ico',
    'Slate.fr': 'https://www.slate.fr/favicon.ico',
    'Les Inrocks': 'https://www.lesinrocks.com/favicon.ico',
    "L'Équipe": 'https://www.lequipe.fr/favicon.ico',
    'RMC Sport': 'https://rmcsport.bfmtv.com/favicon.ico',
    Eurosport: 'https://www.eurosport.fr/favicon.ico',
    'Futura Sciences': 'https://www.futura-sciences.com/favicon.ico',
    'Reddit France': 'https://www.reddit.com/favicon.ico',
    WikiHow: 'https://www.wikihow.com/favicon.ico',
    Instructables: 'https://www.instructables.com/favicon.ico',
    iFixit: 'https://www.ifixit.com/favicon.ico',
    SeLoger: 'https://www.seloger.com/favicon.ico',
    PAP: 'https://www.pap.fr/favicon.ico',
    'Le Bon Coin': 'https://www.leboncoin.fr/favicon.ico',
  };

  private readonly DEFAULT_IMAGE_MAP: Record<string, string> = {
    'Le Monde': '/og/og-default-pulse.svg',
    'BBC News': '/og/og-default-pulse.svg',
    'France 24': '/og/og-default-pulse.svg',
    TechCrunch: '/og/og-default-pulse.svg',
    'The Verge': '/og/og-default-pulse.svg',
    'Le Figaro': '/og/og-default-pulse.svg',
    '01net': '/og/og-default-pulse.svg',
    Numerama: '/og/og-default-pulse.svg',
    Clubic: '/og/og-default-pulse.svg',
    Korben: '/og/og-default-pulse.svg',
    'Journal du Geek': '/og/og-default-pulse.svg',
    'Ars Technica': '/og/og-default-pulse.svg',
    WikiHow: '/og/og-default-savoir.svg',
    Instructables: '/og/og-default-savoir.svg',
    iFixit: '/og/og-default-savoir.svg',
  };

  // ══════════════════════════════════════════════════════════════════════════════
  // MOTS-CLÉS POUR CLASSIFICATION INTELLIGENTE PAR CATÉGORIE
  // ══════════════════════════════════════════════════════════════════════════════

  // Mots-clés TUTORIELS (doivent être présents pour garder la catégorie TUTORIELS)
  private readonly TUTORIELS_KEYWORDS = [
    'comment',
    'pourquoi',
    'comprendre',
    'guide',
    'méthode',
    'fonctionnement',
    'tuto',
    'tutoriel',
    'apprendre',
    'étape',
    'astuce',
    'protocole',
    'solution',
    'installation',
    'configuration',
    'réparer',
    'fabriquer',
    'diy',
    'how-to',
    'pas à pas',
    'step by step',
    'tutorial',
    'learn',
    'course',
    'explication',
    '-faire',
    'réaliser',
    'construire',
    'créer',
    'faire soi-même',
    'bricolage',
    'recette',
    ' cuisine',
    'jardinage',
    'conseils',
    'tips',
    'tricks',
  ];

  // Mots-clés ANNONCES (doivent être présents pour garder la catégorie ANNONCES)
  private readonly ANNONCES_KEYWORDS = [
    'vends',
    'loue',
    'recherche',
    'prix',
    'urgent',
    'offre',
    'emploi',
    'cdi',
    'cdd',
    'stage',
    'appartement',
    'maison',
    'terrain',
    'occasion',
    'neuf',
    '€',
    'fcfa',
    'disponible',
    'contactez-moi',
    'achète',
    'vend',
    'location',
    'à vendre',
    'à louer',
    'recherche',
    'recrute',
    'postule',
    'cv',
    'lettre de motivation',
    'salaire',
    'embauche',
    'immobilier',
    'voiture',
    'véhicule',
    'electroménager',
    'meuble',
    'studio',
    't2',
    't3',
    't4',
    'f5',
    'loyer',
    'charges',
    'surface',
    'm²',
    'km',
    'annecy',
    'paris',
    'lyon',
  ];

  // Mots-clés AVIS (doivent être présents pour garder la catégorie AVIS)
  private readonly AVIS_KEYWORDS = [
    'test',
    'critique',
    'review',
    'verdict',
    'chronique',
    'avis',
    'notre test',
    'notre avis',
    'à tester',
    'décryptage',
    'comparatif',
    'album review',
    'film review',
    'game test',
    'preview',
    'preview',
    'critique de',
    'test de',
    'essai',
    'évaluation',
    'note',
    'score',
    '★',
    'étoile',
    'stars',
    '/20',
    '/10',
    'noté',
    'notée',
  ];

  // Mots-clés qui indiquent une ACTUALITÉ (catégorie par défaut si pas de mot-clé catégorie)
  private readonly ACTUALITE_KEYWORDS = [
    'élection',
    'tribunal',
    'chiffres',
    'audience',
    'officiel',
    'annonce',
    'déclare',
    'déclaration',
    'conference',
    'conférence',
    'brevet',
    'procès',
    'condamné',
    'relaxé',
    'acquitté',
    'mort',
    'décès',
    'victime',
    'blessé',
    'accident',
    'drame',
    'politique',
    'gouvernement',
    'président',
    'ministre',
    'parlement',
    'économie',
    'finance',
    'bourse',
    'action',
    'crise',
    'match',
    'score',
    'résultat',
    'victoire',
    'défaite',
    'dépasser',
    'record',
    'chiffre',
    'étude',
    'sondage',
    'rapport',
    'nouveau',
    'nouvelle',
    'lance',
    'présente',
    'reveal',
    'unveil',
    // Mots-clés sport pour éviter les news sport dans AVIS
    ' PSG ',
    ' OM ',
    ' Lyon ',
    ' Monaco ',
    ' France ',
    ' handball',
    ' rugby',
    ' tennis',
    'NBA',
    'NFL',
    'transfert',
    'mercato',
    'signé',
    'engagement',
    'contract',
    // Mots-clés cinéma/TV pour éviter les news
    'bande-annonce',
    'teaser',
    'release date',
    'sortie',
    'réalisé par',
    'produit par',
    'diffusé',
    'série',
    'saison',
  ];

  // ══════════════════════════════════════════════════════════════════════════════
  // METHODS
  // ══════════════════════════════════════════════════════════════════════════════

  /**
   * Get the strict category for a source with content-based classification
   * Applies keyword filtering to ensure only relevant content goes into specialized categories
   */
  getCategory(sourceName: string, title?: string, url?: string): string {
    const baseCategory =
      SOURCE_TO_CATEGORY[sourceName] || CATEGORIES.ACTUALITES;
    const contentToAnalyze = `${title || ''} ${url || ''}`.toLowerCase();

    // ═══ TUTORIELS Sources ─────────────────────────────────────────────────
    if (baseCategory === CATEGORIES.TUTORIELS) {
      const hasTutorialKeyword = this.TUTORIELS_KEYWORDS.some((keyword) =>
        contentToAnalyze.includes(keyword.toLowerCase()),
      );
      // If no tutorial keyword, move to ACTUALITES
      if (!hasTutorialKeyword) {
        return CATEGORIES.ACTUALITES;
      }
      return CATEGORIES.TUTORIELS;
    }

    // ═══ ANNONCES Sources ─────────────────────────────────────────────────
    if (baseCategory === CATEGORIES.ANNONCES) {
      const hasAnnonceKeyword = this.ANNONCES_KEYWORDS.some((keyword) =>
        contentToAnalyze.includes(keyword.toLowerCase()),
      );
      // If no annonce keyword, move to ACTUALITES
      if (!hasAnnonceKeyword) {
        return CATEGORIES.ACTUALITES;
      }
      return CATEGORIES.ANNONCES;
    }

    // ═══ AVIS Sources ──────────────────────────────────────────────────────
    if (baseCategory === CATEGORIES.AVIS) {
      // Check for actualité keywords first (they override AVIS)
      const hasActualiteKeyword = this.ACTUALITE_KEYWORDS.some((keyword) =>
        contentToAnalyze.includes(keyword.toLowerCase()),
      );

      if (hasActualiteKeyword) {
        return CATEGORIES.ACTUALITES;
      }

      // Check for AVIS keywords
      const hasAvisKeyword = this.AVIS_KEYWORDS.some((keyword) =>
        contentToAnalyze.includes(keyword.toLowerCase()),
      );

      // Sources that publish mostly news (not reviews)
      const newsHeavySources = ['RMC Sport', 'Eurosport', "L'Équipe"];
      if (newsHeavySources.includes(sourceName)) {
        // Only keep in AVIS if there's an explicit review keyword
        if (!hasAvisKeyword) {
          return CATEGORIES.ACTUALITES;
        }
      }

      // For other AVIS sources, require at least one AVIS keyword
      // Otherwise, it's likely a news article
      if (!hasAvisKeyword) {
        return CATEGORIES.ACTUALITES;
      }

      return CATEGORIES.AVIS;
    }

    // For ACTUALITES sources, keep as is (default)
    return baseCategory;
  }

  /**
   * Extract rating from content if present
   * Returns the rating value (normalized to 1-5 scale) or null if not found
   */
  extractRating(content: string): number | null {
    if (!content) return null;

    const contentLower = content.toLowerCase();

    // Pattern: X/5 or X/10 or X/20 or X/4
    const patterns = [
      /(\d+)[/,](\d+)/, // 4/5, 8/10, 16/20
      /note[:\s]+(\d+)/i, // "note: 4" or "note 4"
      /score[:\s]+(\d+)/i, // "score: 85" (will be normalized)
      /★\s*(\d+)/, // "★ 4"
      /(\d+)\s*(étoiles|stars)/i, // "4 stars" or "4 étoiles"
      /classement[:\s]+(\d+)/i, // "classement: 3"
    ];

    for (const pattern of patterns) {
      const match = contentLower.match(pattern);
      if (match && match[1]) {
        const numerator = parseInt(match[1], 10);
        const denominator = match[2] ? parseInt(match[2], 10) : null;

        if (denominator) {
          // It's a fraction like X/Y
          // Normalize to 1-5 scale
          if (denominator === 5) {
            return Math.min(5, Math.max(1, numerator));
          } else if (denominator === 10) {
            return Math.round(numerator / 2); // 8/10 -> 4
          } else if (denominator === 20) {
            return Math.round(numerator / 4); // 16/20 -> 4
          } else if (denominator === 4) {
            return numerator;
          }
        } else {
          // Just a number, assume it's already on 1-5 scale
          if (numerator >= 1 && numerator <= 5) {
            return numerator;
          } else if (numerator > 5 && numerator <= 100) {
            // Assume 100-based score, normalize to 5
            return Math.round(numerator / 20); // 80 -> 4
          }
        }
      }
    }

    return null;
  }

  /**
   * Check if article content contains a rating/note (legacy method)
   * Returns true if rating keywords are found
   */
  hasRating(content: string): boolean {
    return this.extractRating(content) !== null;
  }

  /**
   * Map source name to zone and sub-category (for UI display)
   */
  map(sourceName: string): ZoneMapping {
    const mapping = this.ZONE_MAP[sourceName] || {
      zone: 'pulse',
      category: 'actualite',
    };

    return {
      zone: mapping.zone,
      category: mapping.category,
      favicon: this.FAVICON_MAP[sourceName] || '',
      defaultImage:
        this.DEFAULT_IMAGE_MAP[sourceName] || '/og/og-default-pulse.svg',
    };
  }

  /**
   * Get favicon URL for source
   */
  getFavicon(sourceName: string): string {
    return this.FAVICON_MAP[sourceName] || '';
  }

  /**
   * Get default image for source
   */
  getDefaultImage(sourceName: string): string {
    return this.DEFAULT_IMAGE_MAP[sourceName] || '/og/og-default-pulse.svg';
  }

  /**
   * Get all known sources
   */
  getKnownSources(): string[] {
    return Object.keys(this.ZONE_MAP);
  }

  /**
   * Check if a category is valid
   */
  isValidCategory(category: string): boolean {
    return Object.values(CATEGORIES).includes(category as Category);
  }

  /**
   * Catégorie fine attendue par les sous-routes du front
   * (/pulse/tech|monde|economie|culture, /savoir/technique|guides|debutant,
   * /avis/produits|services|culture|confrontations). Les catégories macro
   * (ACTUALITES…) ne correspondent à aucune sous-route : avant ce fix,
   * ces pages étaient vides pour toujours (audit du 2026-12-12).
   * Mots-clés du titre d'abord, source par défaut ensuite. `top` est
   * attribué à part (les plus consultés), d'où son absence des règles.
   */
  classifyFine(zone: string, title: string): string | null {
    const rules: Record<string, Array<[string, RegExp]>> = {
      pulse: [
        [
          'tech',
          /tech|ia\b|intelligence artificielle|smartphone|logiciel|application|informatique|cyber|robot|gadget|start-?up|numérique|apple|google|samsung|openai|chatgpt|jeu vidéo|console|pirat|données personnelles/i,
        ],
        [
          'economie',
          /économ|bourse|marché|inflation|chômage|croissance|pétrole|investissement|banque|euro\b|dollar|salaire|pouvoir d'achat|prix de/i,
        ],
        [
          'culture',
          /cinéma|film|série\b|musique|festival|livre|exposition|concert|oscars|césar|netflix|celebrit/i,
        ],
      ],
      savoir: [
        [
          'debutant',
          /débutant|apprendre|initiation|premiers pas|pour les grands débutants|bases de/i,
        ],
        [
          'guides',
          /guide|tutoriel|tuto\b|comment (faire|créer|installer|configurer|choisir)|étape par étape|astuces/i,
        ],
      ],
      avis: [
        [
          'confrontations',
          /\bvs\b|versus|face à|confrontation|comparatif|comparaison/i,
        ],
        ['produits', /\btest\b|revue|évaluation de|prise en main|unboxing/i],
        ['services', /application|service|abonnement|plateforme|forfait/i],
      ],
    };
    const defaults: Record<string, string> = {
      pulse: 'monde',
      savoir: 'technique',
      avis: 'culture',
    };
    const zoneRules = rules[zone];
    if (zoneRules) {
      for (const [cat, re] of zoneRules) {
        if (re.test(title)) return cat;
      }
    }
    return defaults[zone] ?? null;
  }
}
