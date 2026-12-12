import { db } from './index';
import { articles } from './schema';
import { eq, sql } from 'drizzle-orm';

async function checkArticlesByZone() {
  try {
    console.log('🔍 Analyse des articles par zone...\n');

    // Compter tous les articles
    const totalResult = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(articles);

    console.log(`📊 Total articles: ${totalResult[0].count}\n`);

    // Compter par zone
    const zoneCounts = await db
      .select({
        zone: articles.zone,
        count: sql<number>`count(*)::int`,
      })
      .from(articles)
      .groupBy(articles.zone)
      .orderBy(sql`count(*) DESC`);

    console.log('📍 Distribution par zone:');
    zoneCounts.forEach((row) => {
      const percentage = ((row.count / totalResult[0].count) * 100).toFixed(1);
      console.log(
        `  ${row.zone?.toUpperCase()}: ${row.count} articles (${percentage}%)`,
      );
    });

    // Compter par type
    const typeCounts = await db
      .select({
        type: articles.type,
        count: sql<number>`count(*)::int`,
      })
      .from(articles)
      .groupBy(articles.type)
      .orderBy(sql`count(*) DESC`);

    console.log('\n📝 Distribution par type:');
    typeCounts.forEach((row) => {
      const percentage = ((row.count / totalResult[0].count) * 100).toFixed(1);
      console.log(
        `  ${row.type?.toUpperCase()}: ${row.count} articles (${percentage}%)`,
      );
    });

    // Exemples par zone
    console.log('\n📋 Exemples par zone:');
    for (const zoneRow of zoneCounts) {
      if (zoneRow.zone) {
        const examples = await db
          .select({
            id: articles.id,
            title: articles.title,
            zone: articles.zone,
            type: articles.type,
            category: articles.category,
          })
          .from(articles)
          .where(eq(articles.zone, zoneRow.zone))
          .limit(3);

        console.log(
          `\n  ${zoneRow.zone?.toUpperCase()} (${zoneRow.count} total):`,
        );
        examples.forEach((article) => {
          console.log(
            `    - ${article.title} (${article.type}, ${article.category})`,
          );
        });
      }
    }
  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    process.exit(0);
  }
}

checkArticlesByZone();
