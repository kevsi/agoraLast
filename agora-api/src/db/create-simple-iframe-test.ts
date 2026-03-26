import { db } from './index';
import { articles } from './schema';

async function createSimpleVideoTest() {
  try {
    console.log('🧪 Création d\'article test avec iframe simple...\n');

    // Iframe YouTube le plus simple possible
    const simpleContent = `
      <h2>Test iframe simple</h2>
      <p>Test avec iframe YouTube simple:</p>
      
      <iframe 
        src="https://www.youtube.com/embed/dQw4w9WgXcQ" 
        style="width:560px;height:315px;border:none;"
        allowfullscreen>
      </iframe>
      
      <p>Fin du test.</p>
    `;

    const testArticle = {
      title: 'Test Iframe Simple',
      slug: `test-simple-iframe-${Date.now()}`,
      content: simpleContent,
      excerpt: 'Test avec iframe YouTube simple',
      zone: 'pulse' as const,
      category: 'ACTUALITES',
      status: 'published' as const,
      coverImage: null,
      hasVideo: true,
      readTime: '1 min',
      authorId: null,
      isExternal: false,
      sourceName: 'Test System',
      sourceType: 'user',
      viewCount: 0,
      sharesCount: 0,
      isFeatured: false,
      reliabilityScore: 0,
      reliabilityVotes: 0,
      verdictOui: 0,
      verdictNon: 0,
      hasChoices: false,
      confrontationType: false,
      difficultyVotes: 0,
      aiExcerpt: null,
      aiKeyPoints: null,
      aiReadTime: null,
      aiSuggestedTags: null,
      rating: null,
      reliabilityLevel: null,
      reliabilitySignals: null,
      reliabilityWarning: null,
      tags: ['test', 'iframe', 'simple'],
      publishedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const [article] = await db.insert(articles).values(testArticle).returning();
    
    console.log('✅ Article test créé !');
    console.log(`📝 ID: ${article.id}`);
    console.log(`🔗 Slug: ${article.slug}`);
    console.log(`🌐 URL: http://localhost:3000/pulse/${article.slug}`);
    
    console.log('\n📋 Contenu HTML brut:');
    console.log(article.content);
    
  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    process.exit(0);
  }
}

createSimpleVideoTest();
