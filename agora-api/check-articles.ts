import { db } from './src/db';
import { articles } from './src/db/schema';
import { eq, desc } from 'drizzle-orm';

async function check() {
  console.log('\n=== VERIFICATION DES ARTICLES CRAWLES ===\n');
  
  const external = await db
    .select()
    .from(articles)
    .where(eq(articles.isExternal, true))
    .orderBy(desc(articles.createdAt));

  console.log('Total articles crawlés:', external.length);

  // Statistiques par zone
  const zoneStats: Record<string, number> = {};
  external.forEach(a => {
    zoneStats[a.zone] = (zoneStats[a.zone] || 0) + 1;
  });
  console.log('\nDistribution par zone:');
  Object.entries(zoneStats).forEach(([zone, count]) => {
    console.log(`  ${zone}: ${count}`);
  });

  // Vérifier les 3 premiers
  console.log('\n=== TOP 3 ARTICLES RECENTS ===\n');
  external.slice(0, 3).forEach((a, i) => {
    console.log(`${i + 1}. ${a.title?.slice(0, 60)}`);
    console.log(`   Zone: ${a.zone} | Source: ${a.sourceName}`);
    console.log(`   Content: ${a.content?.length} chars | Image: ${a.coverImage ? '✅' : '❌'}`);
    console.log(`   ReadTime: ${a.readTime || 'N/A'}`);
  });

  // Vérifier la longueur du contenu
  const avgContentLength = Math.round(
    external.reduce((sum, a) => sum + (a.content?.length || 0), 0) / external.length
  );
  console.log(`\n=== STATISTIQUES CONTENU ===`);
  console.log(`Longueur moyenne du contenu: ${avgContentLength} chars`);
  console.log(`Articles avec image: ${external.filter(a => a.coverImage).length}/${external.length}`);
}

check()
  .then(() => process.exit(0))
  .catch(err => {
    console.error('ERROR:', err.message);
    process.exit(1);
  });
