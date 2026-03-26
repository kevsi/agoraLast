// import { db } from './index';
// import { articles } from './schema';
// import { reliabilityVotes } from './schema/reliability-votes.schema';
// import { verdictVotes } from './schema/verdict-votes.schema';
// import { difficultyVotes } from './schema/difficulty-votes.schema';
// import { avisVotes } from './schema/avis-votes.schema';
// import { votes } from './schema/votes.schema';
// import { comments } from './schema/comments.schema';
// import { emotionalReactions } from './schema/emotional-reactions.schema';
// import { tags } from './schema/tags.schema';
// import { avisChoices } from './schema/avis-choices.schema';
// import { dossierArticles } from './schema/dossier-articles.schema';
// import { eq, sql } from 'drizzle-orm';

// async function deleteArticlesByZone(zone: string) {
//   try {
//     const validZones = ['pulse', 'savoir', 'avis', 'forum', 'place'];
    
//     if (!validZones.includes(zone)) {
//       console.error(`❌ Zone invalide: ${zone}`);
//       console.log(`📝 Zones valides: ${validZones.join(', ')}`);
//       process.exit(1);
//     }

//     console.log(`⚠️  Ce script va supprimer TOUS les articles de la zone "${zone.toUpperCase()}"`);
//     console.log('📊 Vérification avant suppression...\n');

//     // Compter les articles dans cette zone
//     const countResult = await db
//       .select({ count: sql<number>`count(*)::int` })
//       .from(articles)
//       .where(eq(articles.zone, zone as any));
    
//     const totalArticles = countResult[0].count;
//     console.log(`📈 Articles dans la zone ${zone.toUpperCase()}: ${totalArticles}`);

//     if (totalArticles === 0) {
//       console.log(`✅ Aucun article à supprimer dans la zone ${zone.toUpperCase()}.`);
//       process.exit(0);
//     }

//     // Quelques exemples avant suppression
//     const examples = await db
//       .select({
//         id: articles.id,
//         title: articles.title,
//         createdAt: articles.createdAt
//       })
//       .from(articles)
//       .where(eq(articles.zone, zone as any))
//       .limit(3);
    
//     console.log('\n📋 Exemples d\'articles à supprimer:');
//     examples.forEach(article => {
//       console.log(`  - ${article.title} (ID: ${article.id})`);
//     });

//     // Confirmation
//     console.log(`\n⚠️  Pour supprimer les ${totalArticles} articles de la zone ${zone.toUpperCase()}, exécutez:`);
//     console.log(`   npm run delete-zone:${zone}:confirm`);
//     console.log('\n   Ou annulez avec Ctrl+C maintenant.\n');

//     // Attendre 10 secondes
//     console.log('⏳ Annulation automatique dans 10 secondes...');
//     await new Promise(resolve => setTimeout(resolve, 10000));
    
//     console.log('❌ Opération annulée (timeout).');
//     process.exit(0);

//   } catch (error) {
//     console.error('❌ Erreur:', error);
//     process.exit(1);
//   }
// }

// async function deleteArticlesByZoneConfirmed(zone: string) {
//   try {
//     console.log(`🗑️  SUPPRESSION DES ARTICLES DE LA ZONE "${zone.toUpperCase()}"`);
//     console.log('⚠️  Cette opération est IRREVERSIBLE!\n');

//     // Compter avant suppression
//     const countResult = await db
//       .select({ count: sql<number>`count(*)::int` })
//       .from(articles)
//       .where(eq(articles.zone, zone as any));
    
//     const totalArticles = countResult[0].count;
//     console.log(`📊 Articles à supprimer: ${totalArticles}`);

//     if (totalArticles === 0) {
//       console.log(`✅ Aucun article à supprimer dans la zone ${zone.toUpperCase()}.`);
//       process.exit(0);
//     }

//     // Étape 1: Supprimer les données dépendantes pour cette zone
//     console.log('🔗 Suppression des données dépendantes...');
    
//     const dependentTables = [
//       { name: 'reliability_votes', table: reliabilityVotes },
//       { name: 'verdict_votes', table: verdictVotes },
//       { name: 'difficulty_votes', table: difficultyVotes },
//       { name: 'avis_votes', table: avisVotes },
//       { name: 'votes', table: votes },
//       { name: 'comments', table: comments },
//       { name: 'emotional_reactions', table: emotionalReactions },
//       { name: 'tags', table: tags },
//       { name: 'avis_choices', table: avisChoices },
//       { name: 'dossier_articles', table: dossierArticles },
//     ];

//     // D'abord, récupérer les IDs des articles à supprimer
//     const articlesToDelete = await db
//       .select({ id: articles.id })
//       .from(articles)
//       .where(eq(articles.zone, zone as any));
    
//     const articleIds = articlesToDelete.map(a => a.id);
//     console.log(`   📋 ${articleIds.length} articles identifiés pour suppression`);

//     // Supprimer les données dépendantes pour ces articles spécifiques
//     for (const { name, table } of dependentTables) {
//       try {
//         // Vérifier si la table a une colonne articleId
//         const hasArticleId = ['reliability_votes', 'verdict_votes', 'difficulty_votes', 'avis_votes', 'votes'].includes(name);
        
//         if (hasArticleId) {
//           const countResult = await db
//             .select({ count: sql<number>`count(*)::int` })
//             .from(table)
//             .where(sql`${(table as any).articleId} IN ${sql.array(articleIds)}`);
          
//           const count = countResult[0].count;
//           if (count > 0) {
//             console.log(`   🗑️  Suppression de ${count} entrées dans ${name}...`);
//             await db.delete(table).where(sql`${(table as any).articleId} IN ${sql.array(articleIds)}`);
//             console.log(`   ✅ ${name} entries supprimées avec succès`);
//           } else {
//             console.log(`   ✅ Aucune entrée dans ${name} pour ces articles`);
//           }
//         }
//       } catch (error) {
//         console.log(`   ⚠️  Erreur avec ${name}: ${error.message}`);
//       }
//     }

//     // Étape 2: Supprimer les articles de cette zone
//     console.log(`\n🗑️  Suppression des articles de la zone ${zone.toUpperCase()}...`);
//     const deleteResult = await db.delete(articles).where(eq(articles.zone, zone as any));
    
//     console.log(`✅ ${totalArticles} articles de la zone ${zone.toUpperCase()} supprimés avec succès!`);
    
//     // Vérification
//     const verifyResult = await db
//       .select({ count: sql<number>`count(*)::int` })
//       .from(articles)
//       .where(eq(articles.zone, zone as any));
    
//     const remainingCount = verifyResult[0].count;
//     if (remainingCount === 0) {
//       console.log(`✅ Vérification réussie: 0 articles restants dans la zone ${zone.toUpperCase()}.`);
//     } else {
//       console.log(`⚠️  Attention: ${remainingCount} articles restants dans la zone ${zone.toUpperCase()}.`);
//     }

//   } catch (error) {
//     console.error('❌ Erreur lors de la suppression:', error);
//     process.exit(1);
//   } finally {
//     process.exit(0);
//   }
// }

// // Récupérer la zone et le mode depuis les arguments
// const zone = process.argv[2];
// const mode = process.argv[3];

// if (!zone) {
//   console.error('❌ Zone requise. Usage: npm run delete-zone:<zone> [confirm]');
//   console.log('📝 Zones disponibles: pulse, savoir, avis, forum, place');
//   process.exit(1);
// }

// if (mode === 'confirm') {
//   deleteArticlesByZoneConfirmed(zone);
// } else {
//   deleteArticlesByZone(zone);
// }
