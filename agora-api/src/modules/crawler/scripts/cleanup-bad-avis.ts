/**
 * Script de nettoyage : Déplace les articles mal classés de AVIS vers ACTUALITES
 *
 * Utilisation: npx ts-node src/modules/crawler/scripts/cleanup-bad-avis.ts
 *
 * Ce script analyse les articles dans la catégorie AVIS et les déplace vers ACTUALITES
 * s'ils ne contiennent pas de mots-clés de critique/avis.
 */

import { db, schema } from '../../../db';
import { eq } from 'drizzle-orm';

const { articles } = schema;

// Mots-clés qui indiquent qu'un article n'est PAS un avis (c'est une actualité)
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

// Mots-clés qui indiquent qu'un article EST un avis (test, critique)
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
];

async function cleanupBadAvis() {
  console.log('🔍 Début du nettoyage des articles mal classés...\n');

  // 1. Récupérer tous les articles dans AVIS
  const avisArticles = await db
    .select({
      id: articles.id,
      title: articles.title,
      sourceName: articles.sourceName,
      sourceUrl: articles.sourceUrl,
      zone: articles.zone,
      category: articles.category,
      createdAt: articles.createdAt,
    })
    .from(articles)
    .where(eq(articles.category, 'AVIS'))
    .limit(500);

  console.log(
    `📊 Trouvés ${avisArticles.length} articles dans la catégorie AVIS\n`,
  );

  let movedCount = 0;
  let keptCount = 0;
  const movedArticles: { id: number; title: string; reason: string }[] = [];

  for (const article of avisArticles) {
    const titleLower = article.title.toLowerCase();
    const sourceUrlLower = (article.sourceUrl || '').toLowerCase();
    const contentToAnalyze = `${titleLower} ${sourceUrlLower}`;

    // Vérifier si c'est un vrai avis (contient des mots-clés d'avis)
    const hasAvisKeyword = AVIS_KEYWORDS.some((keyword) =>
      contentToAnalyze.includes(keyword.toLowerCase()),
    );

    // Vérifier si c'est une actualité mal classée
    const hasActualiteKeyword = ACTUALITE_KEYWORDS.some((keyword) =>
      contentToAnalyze.includes(keyword.toLowerCase()),
    );

    // Sources qui publish surtout des news (pas des reviews)
    const newsHeavySources = ['RMC Sport', 'Eurosport', "L'Équipe"];
    const isNewsHeavySource = newsHeavySources.includes(
      article.sourceName || '',
    );

    // Logique de déplacement
    let shouldMove = false;
    let moveReason = '';

    if (!hasAvisKeyword && hasActualiteKeyword) {
      // Pas de mot-clé avis + mot-clé actualité = déplacer
      shouldMove = true;
      moveReason = 'Contient mot-clé actualité';
    } else if (isNewsHeavySource && !hasAvisKeyword) {
      // Source news (sport) sans mot-clé avis = déplacer
      shouldMove = true;
      moveReason = `Source news (${article.sourceName}) sans mot-clé avis`;
    }

    if (shouldMove) {
      movedCount++;
      movedArticles.push({
        id: article.id,
        title: article.title,
        reason: moveReason,
      });

      // Déplacer vers ACTUALITES
      await db
        .update(articles)
        .set({
          category: 'ACTUALITES',
        })
        .where(eq(articles.id, article.id));
    } else {
      keptCount++;
    }
  }

  console.log('='.repeat(60));
  console.log('📈 RÉSULTAT DU NETTOYAGE');
  console.log('='.repeat(60));
  console.log(`✅ Articles conservés dans AVIS: ${keptCount}`);
  console.log(`🔄 Articles déplacés vers ACTUALITES: ${movedCount}`);
  console.log('='.repeat(60));

  if (movedArticles.length > 0) {
    console.log('\n📝 Articles déplacés (premiers 20):\n');
    for (const art of movedArticles.slice(0, 20)) {
      const shortTitle =
        art.title.length > 60 ? art.title.slice(0, 60) + '...' : art.title;
      console.log(`  [${art.id}] ${art.reason}`);
      console.log(`       "${shortTitle}"\n`);
    }
    if (movedArticles.length > 20) {
      console.log(`  ... et ${movedArticles.length - 20} autres\n`);
    }
  }

  console.log('✨ Nettoyage terminé !');
}

// Exécuter le script
cleanupBadAvis()
  .then(() => {
    console.log('Script terminé avec succès');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Erreur lors du nettoyage:', error);
    process.exit(1);
  });
