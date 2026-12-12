/* import { db } from './index';
import { articles } from './schema';
import { reliabilityVotes } from './schema/reliability-votes.schema';
import { verdictVotes } from './schema/verdict-votes.schema';
import { difficultyVotes } from './schema/difficulty-votes.schema';
import { avisVotes } from './schema/avis-votes.schema';
import { votes } from './schema/votes.schema';
import { comments } from './schema/comments.schema';
import { emotionalReactions } from './schema/emotional-reactions.schema';
import { tags } from './schema/tags.schema';
import { avisChoices } from './schema/avis-choices.schema';
import { dossierArticles } from './schema/dossier-articles.schema';
import { sql } from 'drizzle-orm';

async function deleteAllArticles() {
  try {
    console.log('⚠️  ATTENTION: Ce script va supprimer TOUS les articles de la base de données!');
    console.log('📊 Vérification avant suppression...\n');

    // Compter les articles avant suppression
    const countResult = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(articles);
    
    const totalArticles = countResult[0].count;
    console.log(`📈 Articles trouvés: ${totalArticles}`);

    if (totalArticles === 0) {
      console.log('✅ Aucun article à supprimer.');
      process.exit(0);
    }

    // Distribution par zone avant suppression
    const zoneCounts = await db
      .select({
        zone: articles.zone,
        count: sql<number>`count(*)::int`
      })
      .from(articles)
      .groupBy(articles.zone)
      .orderBy(sql`count(*) DESC`);
    
    console.log('\n📍 Distribution par zone:');
    zoneCounts.forEach(row => {
      console.log(`  ${row.zone?.toUpperCase()}: ${row.count} articles`);
    });

    // Confirmation explicite
    console.log('\n⚠️  CONFIRMATION REQUISE:');
    console.log('   Pour supprimer TOUS les articles, exécutez:');
    console.log('   npm run delete-all-articles:confirm');
    console.log('\n   Ou annulez avec Ctrl+C maintenant.\n');

    // Attendre 10 secondes pour permettre l'annulation
    console.log('⏳ Annulation automatique dans 10 secondes...');
    await new Promise(resolve => setTimeout(resolve, 10000));
    
    console.log('❌ Opération annulée (timeout).');
    process.exit(0);

  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  }
}

async function deleteAllArticlesConfirmed() {
  try {
    console.log('🗑️  SUPPRESSION DE TOUS LES ARTICLES...');
    console.log('⚠️  Cette opération est IRREVERSIBLE!\n');

    // Compter avant suppression
    const countResult = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(articles);
    
    const totalArticles = countResult[0].count;
    console.log(`📊 Articles à supprimer: ${totalArticles}`);

    // Étape 1: Supprimer les données dépendantes dans l'ordre correct
    console.log('🔗 Suppression des données dépendantes...');
    
    const dependentTables = [
      { name: 'reliability_votes', table: reliabilityVotes },
      { name: 'verdict_votes', table: verdictVotes },
      { name: 'difficulty_votes', table: difficultyVotes },
      { name: 'avis_votes', table: avisVotes },
      { name: 'votes', table: votes },
      { name: 'comments', table: comments },
      { name: 'emotional_reactions', table: emotionalReactions },
      { name: 'tags', table: tags },
      { name: 'avis_choices', table: avisChoices },
      { name: 'dossier_articles', table: dossierArticles },
    ];

    for (const { name, table } of dependentTables) {
      try {
        const countResult = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(table);
        
        const count = countResult[0].count;
        if (count > 0) {
          console.log(`   🗑️  Suppression de ${count} entrées dans ${name}...`);
          await db.delete(table);
          console.log(`   ✅ ${name} vidé avec succès`);
        } else {
          console.log(`   ✅ ${name} déjà vide`);
        }
      } catch (error) {
        console.log(`   ⚠️  Erreur avec ${name}: ${error.message}`);
      }
    }

    // Étape 2: Supprimer les articles
    console.log('\n🗑️  Suppression des articles...');
    const deleteResult = await db.delete(articles);
    
    console.log(`✅ ${totalArticles} articles supprimés avec succès!`);
    console.log('📊 Table "articles" maintenant vide.\n');

    // Vérification
    const verifyResult = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(articles);
    
    const remainingCount = verifyResult[0].count;
    if (remainingCount === 0) {
      console.log('✅ Vérification réussie: 0 articles restants.');
    } else {
      console.log(`⚠️  Attention: ${remainingCount} articles restants.`);
    }

  } catch (error) {
    console.error('❌ Erreur lors de la suppression:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

// Vérifier quel script exécuter
const scriptName = process.argv[2];

if (scriptName === 'confirm') {
  deleteAllArticlesConfirmed();
} else {
  deleteAllArticles();
}
 */
