import { db } from './index';
import { articles } from './schema';

async function createRealVideoTest() {
  try {
    console.log('🧪 Création d\'article test avec vraie vidéo YouTube...\n');

    // Contenu avec une vraie iframe YouTube
    const testContent = `
      <h2>Test vidéo YouTube réelle</h2>
      <p>Ceci est un test avec une vraie vidéo YouTube:</p>
      
      <iframe width="560" height="315" 
        src="https://www.youtube.com/embed/dQw4w9WgXcQ" 
        title="YouTube video player" 
        frameborder="0" 
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
        allowfullscreen>
      </iframe>
      
      <p>La vidéo devrait s'afficher correctement.</p>
    `;

    const testArticle = {
      title: 'Test Vidéo YouTube Réelle',
      slug: `test-real-video-${Date.now()}`,
      content: testContent,
      excerpt: 'Test avec une vraie vidéo YouTube pour vérifier l\'affichage',
      zone: 'pulse' as const,
      category: 'ACTUALITES',
      status: 'published' as const,
      coverImage: null, // Pas d'image pour tester le thumbnail auto
      hasVideo: true,
      readTime: '2 min',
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
      tags: ['test', 'video', 'youtube'],
      publishedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const [article] = await db.insert(articles).values(testArticle).returning();
    
    console.log('✅ Article test créé avec succès !');
    console.log(`📝 ID: ${article.id}`);
    console.log(`🔗 Slug: ${article.slug}`);
    console.log(`🎬 Has Video: ${article.hasVideo}`);
    console.log(`📊 Contenu iframe: ${article.content.includes('iframe') ? 'Oui' : 'Non'}`);
    console.log(`🖼️ Cover Image: ${article.coverImage || 'Null'}`);
    
    console.log('\n🌐 URL de test:');
    console.log(`http://localhost:3000/pulse/${article.slug}`);
    
    console.log('\n📋 Contenu HTML:');
    console.log(article.content);
    
  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    process.exit(0);
  }
}

createRealVideoTest();
