/**
 * Script de migration pour mettre à jour les catégories des articles existants
 *
 * Ce script attribue la bonne catégorie (ACTUALITES, TUTORIELS, ANNONCES, AVIS)
 * à tous les articles déjà présents en base de données, en fonction de leur sourceName.
 *
 * Usage: npx ts-node src/modules/crawler/scripts/migrate-categories.ts
 *
 * ou via NestJS: npm run start:prod -- --runMigrations
 */

import { db, schema } from '../../../db';
import { eq, sql } from 'drizzle-orm';

// ════════════════════════════════════════════════════════════════════════════
// MAP SOURCE NAME → CATEGORY (identique à ZoneMapperService)
// ════════════════════════════════════════════════════════════════════════════
const SOURCE_TO_CATEGORY: Record<string, string> = {
  // ── ACTUALITÉS (Page Pulse)
  'Le Monde': 'ACTUALITES',
  'Le Figaro': 'ACTUALITES',
  'Le Figaro.fr': 'ACTUALITES',
  'France 24': 'ACTUALITES',
  'France Info': 'ACTUALITES',
  'BFM TV': 'ACTUALITES',
  LCI: 'ACTUALITES',
  '20 Minutes': 'ACTUALITES',
  'Ouest France': 'ACTUALITES',
  RFI: 'ACTUALITES',
  Reuters: 'ACTUALITES',
  'Courrier International': 'ACTUALITES',
  Euronews: 'ACTUALITES',
  'AP News': 'ACTUALITES',
  'Deutsche Welle': 'ACTUALITES',
  'Al Jazeera': 'ACTUALITES',
  'BBC News': 'ACTUALITES',
  NewsAPI: 'ACTUALITES',

  // Tech news (categorized as ACTUALITES)
  TechCrunch: 'ACTUALITES',
  'The Verge': 'ACTUALITES',
  'Ars Technica': 'ACTUALITES',
  '01net': 'ACTUALITES',
  Numerama: 'ACTUALITES',
  Clubic: 'ACTUALITES',
  Korben: 'ACTUALITES',
  'Journal du Geek': 'ACTUALITES',
  'Hacker News': 'ACTUALITES',
  'Futura Sciences': 'ACTUALITES',

  // ── TUTORIELS (Page Savoir)
  WikiHow: 'TUTORIELS',
  Instructables: 'TUTORIELS',
  iFixit: 'TUTORIELS',

  // ── ANNONCES (Page Place Immobilier/Job)
  SeLoger: 'ANNONCES',
  PAP: 'ANNONCES',
  'Le Figaro Immobilier': 'ANNONCES',
  Cadremploi: 'ANNONCES',
  'Welcome to the Jungle': 'ANNONCES',
  Monster: 'ANNONCES',
  RegionsJob: 'ANNONCES',
  'Le Bon Coin': 'ANNONCES',

  // ── AVIS (Page Culture)
  AlloCiné: 'AVIS',
  'Jeuxvideo.com': 'AVIS',
  'Slate.fr': 'AVIS',
  'Les Inrocks': 'AVIS',
  "L'Équipe": 'AVIS',
  'RMC Sport': 'AVIS',
  Eurosport: 'AVIS',

  // Forum
  'Reddit France': 'ACTUALITES',
};

const { articles } = schema;

/**
 * Récupère la catégorie en fonction du sourceName
 */
function getCategoryForSource(sourceName: string | null): string {
  if (!sourceName) return 'ACTUALITES'; // Default
  return SOURCE_TO_CATEGORY[sourceName] || 'ACTUALITES';
}

/**
 * Récupère tous les articles avec leur sourceName
 */
async function getAllArticles(): Promise<
  { id: number; sourceName: string | null; category: string | null }[]
> {
  return db
    .select({
      id: articles.id,
      sourceName: articles.sourceName,
      category: articles.category,
    })
    .from(articles);
}

/**
 * Met à jour la catégorie d'un article
 */
async function updateArticleCategory(
  articleId: number,
  newCategory: string,
): Promise<void> {
  await db
    .update(articles)
    .set({ category: newCategory })
    .where(eq(articles.id, articleId));
}

/**
 * Point d'entrée du script de migration
 */
async function migrateCategories(): Promise<void> {
  console.log('🚀 Début de la migration des catégories...\n');

  const allArticles = await getAllArticles();
  console.log(`📊 ${allArticles.length} articles à migrer`);

  let updated = 0;
  let skipped = 0;
  let errors = 0;

  for (const article of allArticles) {
    try {
      const newCategory = getCategoryForSource(article.sourceName);

      // Ne mettre à jour que si la catégorie est différente
      if (article.category !== newCategory) {
        await updateArticleCategory(article.id, newCategory);
        console.log(
          `  ✅ [${article.id}] ${article.sourceName || 'Unknown'}:\n      ${article.category || 'NULL'} → ${newCategory}`,
        );
        updated++;
      } else {
        skipped++;
      }
    } catch (error) {
      console.error(`  ❌ [${article.id}] Erreur: ${error}`);
      errors++;
    }
  }

  console.log('\n📈 Résumé de la migration:');
  console.log(`  - Mis à jour: ${updated}`);
  console.log(`  - Ignoré (catégorie identique): ${skipped}`);
  console.log(`  - Erreurs: ${errors}`);
  console.log('\n✅ Migration terminée!');
}

// Exécuter la migration
migrateCategories().catch(console.error);
