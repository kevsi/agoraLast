/**
 * Script de migration complet : Ré-applique la classification par mots-clés
 * à TOUS les articles existants.
 *
 * Ce script :
 * 1. Analyse chaque article selon les nouvelles règles de classification
 * 2. Déplace les articles mal classés vers la bonne catégorie
 * 3. Extrait les ratings pour les articles AVIS
 *
 * Usage: npx ts-node src/modules/crawler/scripts/migrate-categories-v2.ts
 */

import { db, schema } from '../../../db';
import { sql } from 'drizzle-orm';
import { eq, isNull, isNotNull, or, and } from 'drizzle-orm';

const { articles } = schema;

// ══════════════════════════════════════════════════════════════════════════════
// MOTS-CLÉS POUR CLASSIFICATION
// ══════════════════════════════════════════════════════════════════════════════

const TUTORIELS_KEYWORDS = [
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
  'cuisine',
  'jardinage',
  'conseils',
  'tips',
  'tricks',
];

const ANNONCES_KEYWORDS = [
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
];

const AVIS_KEYWORDS = [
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

const ACTUALITE_KEYWORDS = [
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
  // Sport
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
  // Cinéma/TV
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

// Sources par défaut par catégorie
const SOURCE_TO_CATEGORY: Record<string, string> = {
  WikiHow: 'TUTORIELS',
  Instructables: 'TUTORIELS',
  iFixit: 'TUTORIELS',
  SeLoger: 'ANNONCES',
  PAP: 'ANNONCES',
  'Le Figaro Immobilier': 'ANNONCES',
  Cadremploi: 'ANNONCES',
  'Welcome to the Jungle': 'ANNONCES',
  Monster: 'ANNONCES',
  RegionsJob: 'ANNONCES',
  'Le Bon Coin': 'ANNONCES',
  AlloCiné: 'AVIS',
  'Jeuxvideo.com': 'AVIS',
  'Slate.fr': 'AVIS',
  'Les Inrocks': 'AVIS',
  "L'Équipe": 'AVIS',
  'RMC Sport': 'AVIS',
  Eurosport: 'AVIS',
};

// ══════════════════════════════════════════════════════════════════════════════
// FONCTIONS DE CLASSIFICATION
// ══════════════════════════════════════════════════════════════════════════════

function hasKeyword(content: string, keywords: string[]): boolean {
  const lower = content.toLowerCase();
  return keywords.some((keyword) => lower.includes(keyword.toLowerCase()));
}

function extractRating(content: string): number | null {
  if (!content) return null;

  const contentLower = content.toLowerCase();

  const patterns = [
    /(\d+)[/,](\d+)/,
    /note[:\s]+(\d+)/i,
    /score[:\s]+(\d+)/i,
    /★\s*(\d+)/,
    /(\d+)\s*(étoiles|stars)/i,
    /classement[:\s]+(\d+)/i,
  ];

  for (const pattern of patterns) {
    const match = contentLower.match(pattern);
    if (match && match[1]) {
      const numerator = parseInt(match[1], 10);
      const denominator = match[2] ? parseInt(match[2], 10) : null;

      if (denominator) {
        if (denominator === 5) return Math.min(5, Math.max(1, numerator));
        else if (denominator === 10) return Math.round(numerator / 2);
        else if (denominator === 20) return Math.round(numerator / 4);
        else if (denominator === 4) return numerator;
      } else {
        if (numerator >= 1 && numerator <= 5) return numerator;
        else if (numerator > 5 && numerator <= 100)
          return Math.round(numerator / 20);
      }
    }
  }

  return null;
}

function classifyArticle(
  sourceName: string | null,
  title: string,
  content: string,
  sourceUrl: string | null,
): { category: string; rating: number | null } {
  const baseCategory = sourceName
    ? SOURCE_TO_CATEGORY[sourceName] || 'ACTUALITES'
    : 'ACTUALITES';
  const contentToAnalyze =
    `${title} ${sourceUrl || ''} ${content || ''}`.toLowerCase();

  // TUTORIELS
  if (baseCategory === 'TUTORIELS') {
    if (hasKeyword(contentToAnalyze, TUTORIELS_KEYWORDS)) {
      return { category: 'TUTORIELS', rating: null };
    }
    return { category: 'ACTUALITES', rating: null };
  }

  // ANNONCES
  if (baseCategory === 'ANNONCES') {
    if (hasKeyword(contentToAnalyze, ANNONCES_KEYWORDS)) {
      return { category: 'ANNONCES', rating: null };
    }
    return { category: 'ACTUALITES', rating: null };
  }

  // AVIS
  if (baseCategory === 'AVIS') {
    // Priorité aux mots-clés d'actualité
    if (hasKeyword(contentToAnalyze, ACTUALITE_KEYWORDS)) {
      return { category: 'ACTUALITES', rating: null };
    }

    // Vérifier les mots-clés d'avis
    const hasAvis = hasKeyword(contentToAnalyze, AVIS_KEYWORDS);

    // Sources surtout news
    const newsHeavySources = ['RMC Sport', 'Eurosport', "L'Équipe"];
    if (sourceName && newsHeavySources.includes(sourceName)) {
      if (!hasAvis) {
        return { category: 'ACTUALITES', rating: null };
      }
    }

    // Extraire le rating
    const rating = extractRating(content);

    if (hasAvis || rating !== null) {
      return { category: 'AVIS', rating };
    }

    return { category: 'ACTUALITES', rating: null };
  }

  return { category: 'ACTUALITES', rating: null };
}

// ══════════════════════════════════════════════════════════════════════════════
// MIGRATION
// ══════════════════════════════════════════════════════════════════════════════

async function migrateCategories() {
  console.log('🔄 Début de la migration des catégories (v2)...\n');

  // First, try to add the rating column if it doesn't exist
  try {
    await db.execute(
      sql`ALTER TABLE articles ADD COLUMN IF NOT EXISTS rating INTEGER`,
    );
    console.log('✅ Colonne rating ajoutée\n');
  } catch (e: any) {
    // Column might already exist
    const errMsg = e.message || e.cause?.message || '';
    if (errMsg.includes('already exists')) {
      console.log('ℹ️ Colonne rating déjà existante\n');
    } else {
      console.log('ℹ️ Note:', errMsg.slice(0, 100) || 'Erreur ignorée');
    }
  }

  // Récupérer tous les articles crawlés (externes)
  const allArticles = await db
    .select({
      id: articles.id,
      title: articles.title,
      content: articles.content,
      sourceUrl: articles.sourceUrl,
      sourceName: articles.sourceName,
      category: articles.category,
      rating: articles.rating,
    })
    .from(articles)
    .where(eq(articles.isExternal, true))
    .limit(2000);

  console.log(`📊 ${allArticles.length} articles externes à migrer\n`);

  let movedToActualites = 0;
  let movedToTutoriels = 0;
  let movedToAnnonces = 0;
  let keptInAvis = 0;
  let ratingsExtracted = 0;
  let errors = 0;

  for (const article of allArticles) {
    try {
      const result = classifyArticle(
        article.sourceName,
        article.title || '',
        article.content || '',
        article.sourceUrl || null,
      );

      // Vérifier si quelque chose change
      const categoryChanged = article.category !== result.category;
      const ratingChanged = article.rating !== result.rating;

      if (categoryChanged || ratingChanged) {
        await db
          .update(articles)
          .set({
            category: result.category,
            rating: result.rating,
          })
          .where(eq(articles.id, article.id));

        if (categoryChanged) {
          if (result.category === 'ACTUALITES') {
            movedToActualites++;
          } else if (result.category === 'TUTORIELS') {
            movedToTutoriels++;
          } else if (result.category === 'ANNONCES') {
            movedToAnnonces++;
          } else if (
            result.category === 'AVIS' &&
            article.category !== 'AVIS'
          ) {
            keptInAvis++;
          }
        }

        if (result.rating !== null && ratingChanged) {
          ratingsExtracted++;
        }

        const shortTitle = article.title?.slice(0, 50) || 'Unknown';
        console.log(
          `  [${article.id}] ${article.sourceName}: ${article.category} → ${result.category}${result.rating ? ` (rating: ${result.rating})` : ''}`,
        );
        console.log(`       "${shortTitle}..."`);
      }
    } catch (error) {
      errors++;
      console.error(`  ❌ [${article.id}] Erreur: ${error}`);
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('📈 RÉSULTAT DE LA MIGRATION');
  console.log('='.repeat(60));
  console.log(
    `✅ Conservés dans leur catégorie: ${allArticles.length - movedToActualites - movedToTutoriels - movedToAnnonces}`,
  );
  console.log(`📰 Déplacés vers ACTUALITES: ${movedToActualites}`);
  console.log(`📚 Déplacés vers TUTORIELS: ${movedToTutoriels}`);
  console.log(`🏠 Déplacés vers ANNONCES: ${movedToAnnonces}`);
  console.log(`⭐ Ratings extraits: ${ratingsExtracted}`);
  console.log(`❌ Erreurs: ${errors}`);
  console.log('='.repeat(60));
  console.log('\n✅ Migration terminée !');
}

// Exécuter la migration
migrateCategories()
  .then(() => {
    console.log('\nScript terminé avec succès');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Erreur lors de la migration:', error);
    process.exit(1);
  });
