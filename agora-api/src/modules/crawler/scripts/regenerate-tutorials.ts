/**
 * Script de maintenance pour ré-extraire les tutoriels de mauvaise qualité
 *
 * Ce script parcourt tous les articles de catégorie TUTORIELS dont le contenu
 * contient des phrases de "bruit" (comme "Cet article a été consulté") et
 * relance une extraction avec la nouvelle logique scrapeWithPuppeteer.
 *
 * Usage: npx ts-node src/modules/crawler/scripts/regenerate-tutorials.ts
 */

import { db, schema } from '../../../db';
import { eq, like, or, and } from 'drizzle-orm';
import { PuppeteerScraperService } from '../services/puppeteer-scraper.service';

const { articles } = schema;

// Phrases indiquant un contenu de mauvaise qualité (bruit而非 contenu réel)
const LOW_QUALITY_PATTERNS = [
  'Cet article a été consulté',
  'article vous a-t-il été utile',
  'À propos de ce wikiHow',
  'Sources et citations',
  'Cet article a été écrit par',
  'Dernière mise à jour',
  'trending_box',
  'related_wikihow',
  'was_this_helpful',
  'wikihow_ads',
];

// Configuration
const BATCH_SIZE = 10; // Nombre d'articles à traiter par lot
const DELAY_MS = 2000; // Délai entre chaque scrape (pour éviter le ban)

/**
 * Récupère les articles TUTORIELS avec du contenu de mauvaise qualité
 */
async function getLowQualityTutorials(): Promise<
  Array<{
    id: number;
    title: string;
    content: string | null;
    sourceUrl: string | null;
    sourceName: string | null;
  }>
> {
  // Construire la clause WHERE pour chercher les patterns de bruit
  const conditions = LOW_QUALITY_PATTERNS.map((pattern) =>
    like(articles.content, `%${pattern}%`),
  );

  return db
    .select({
      id: articles.id,
      title: articles.title,
      content: articles.content,
      sourceUrl: articles.sourceUrl,
      sourceName: articles.sourceName,
    })
    .from(articles)
    .where(and(eq(articles.category, 'TUTORIELS'), or(...conditions)));
}

/**
 * Met à jour le contenu d'un article
 */
async function updateArticleContent(
  articleId: number,
  newContent: string,
): Promise<void> {
  await db
    .update(articles)
    .set({
      content: newContent,
      updatedAt: new Date(),
    })
    .where(eq(articles.id, articleId));
}

/**
 * Point d'entrée du script
 */
async function regenerateTutorials(): Promise<void> {
  console.log('🚀 Début de la régénération des tutoriels...\n');

  // Créer une instance du scraper
  const scraper = new PuppeteerScraperService();

  // Récupérer les tutoriels de mauvaise qualité
  const lowQualityArticles = await getLowQualityTutorials();

  if (lowQualityArticles.length === 0) {
    console.log('✅ Aucun tutoriel de mauvaise qualité trouvé!');
    return;
  }

  console.log(`📊 ${lowQualityArticles.length} tutoriels à régénérer\n`);

  let success = 0;
  let skipped = 0;
  let errors = 0;

  for (let i = 0; i < lowQualityArticles.length; i++) {
    const article = lowQualityArticles[i];

    console.log(
      `[${i + 1}/${lowQualityArticles.length}] Traitement: "${article.title}"`,
    );
    console.log(`  - ID: ${article.id}`);
    console.log(`  - Source: ${article.sourceName}`);

    // Vérifier qu'il y a une URL source
    if (!article.sourceUrl) {
      console.log(`  ⚠️  Pas d'URL source, ignoré\n`);
      skipped++;
      continue;
    }

    try {
      // Délai entre chaque requête (pour éviter le ban)
      if (i > 0) {
        await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
      }

      console.log(`  🌐 Scraping: ${article.sourceUrl}`);

      // Relancer le scrape avec la nouvelle logique
      const result = await scraper.scrapeWithPuppeteer(article.sourceUrl);

      if (result.error) {
        console.log(`  ❌ Erreur scrape: ${result.error}`);
        errors++;
      } else if (!result.content || result.content.length < 100) {
        console.log(`  ⚠️  Contenu vide ou trop court après scraping`);
        errors++;
      } else {
        // Vérifier que le nouveau contenu est de meilleure qualité
        const hasNoise = LOW_QUALITY_PATTERNS.some((pattern) =>
          result.content.toLowerCase().includes(pattern.toLowerCase()),
        );

        if (hasNoise) {
          console.log(`  ⚠️  Nouveau contenu contient encore du bruit, ignoré`);
          skipped++;
        } else {
          // Mettre à jour le contenu en base
          await updateArticleContent(article.id, result.content);
          console.log(`  ✅ Mis à jour! (${result.content.length} caractères)`);
          success++;
        }
      }
    } catch (error) {
      console.log(`  ❌ Exception: ${error}`);
      errors++;
    }

    console.log(''); // Ligne vide pour la lisibilité
  }

  console.log('📈 Résumé de la régénération:');
  console.log(`  - Succès: ${success}`);
  console.log(`  - Ignoré: ${skipped}`);
  console.log(`  - Erreurs: ${errors}`);
  console.log('\n✅ Régénération terminée!');
}

// Exécuter le script
regenerateTutorials().catch(console.error);
