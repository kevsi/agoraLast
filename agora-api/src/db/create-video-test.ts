import { db } from './index';
import { articles } from './schema';

async function createTestArticleWithVideo() {
  try {
    console.log("🧪 Création d'article test avec vidéo...\n");

    const testArticle = {
      title: 'Article Test avec Vidéo YouTube',
      slug: `test-video-${Date.now()}`,
      content: `
        <h2>Test de traitement vidéo</h2>
        <p>Cet article contient une vidéo YouTube pour tester le traitement:</p>
        
        <iframe width="560" height="315" 
          src="https://www.youtube.com/embed/dQw4w9WgXcQ" 
          title="YouTube video player" 
          frameborder="0" 
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
          allowfullscreen>
        </iframe>
        
        <p>Texte après la vidéo. La vidéo devrait être correctement intégrée.</p>
        
        <h2>Test avec Dailymotion</h2>
        <iframe frameborder="0" 
          width="480" 
          height="270" 
          src="https://www.dailymotion.com/embed/video/x2jvve" 
          allowfullscreen 
          title="Dailymotion video player">
        </iframe>
        
        <h2>Test avec vidéo native</h2>
        <video controls style="width:100%;max-width:600px;">
          <source src="https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4" type="video/mp4">
          Votre navigateur ne supporte pas la lecture vidéo.
        </video>
      `,
      excerpt:
        'Article de test pour vérifier le traitement des vidéos YouTube, Dailymotion et natives',
      zone: 'pulse' as const,
      category: 'ACTUALITES',
      status: 'published' as const,
      coverImage:
        'https://via.placeholder.com/600x400/030305/ffffff?text=Test+Video',
      hasVideo: true,
      readTime: '3 min',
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
      tags: ['test', 'video'],
      publishedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const [article] = await db.insert(articles).values(testArticle).returning();

    console.log('✅ Article test créé avec succès !');
    console.log(`📝 ID: ${article.id}`);
    console.log(`🔗 Slug: ${article.slug}`);
    console.log(`🎬 Has Video: ${article.hasVideo}`);
    console.log(
      `📊 Contenu vidéo: ${article.content.includes('iframe') ? 'Oui' : 'Non'}`,
    );

    console.log('\n🌐 URL de test:');
    console.log(`http://localhost:3000/pulse/${article.slug}`);
  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    process.exit(0);
  }
}

createTestArticleWithVideo();
