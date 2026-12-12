import { db } from './index';
import { articles } from './schema';
import { eq, sql } from 'drizzle-orm';

async function checkPublishedArticles() {
  try {
    console.log('🔍 Analyse des articles publiés vs non-publiés...\n');

    // Compter par statut
    const statusCounts = await db
      .select({
        status: articles.status,
        count: sql<number>`count(*)::int`,
      })
      .from(articles)
      .groupBy(articles.status)
      .orderBy(sql`count(*) DESC`);

    console.log('📊 Distribution par statut:');
    statusCounts.forEach((row) => {
      console.log(`  ${row.status?.toUpperCase()}: ${row.count} articles`);
    });

    // Compter les publiés par zone
    const publishedByZone = await db
      .select({
        zone: articles.zone,
        count: sql<number>`count(*)::int`,
      })
      .from(articles)
      .where(eq(articles.status, 'published'))
      .groupBy(articles.zone)
      .orderBy(sql`count(*) DESC`);

    console.log('\n📍 Articles PUBLIÉS par zone:');
    publishedByZone.forEach((row) => {
      console.log(`  ${row.zone?.toUpperCase()}: ${row.count} articles`);
    });

    const totalPublished = publishedByZone.reduce(
      (sum, row) => sum + row.count,
      0,
    );
    console.log(`\n📈 Total articles publiés: ${totalPublished}`);
    console.log(`📊 Total explorer pages: ${Math.ceil(totalPublished / 20)}`);
  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    process.exit(0);
  }
}

checkPublishedArticles();
