import { YtdlpService } from '../../src/modules/crawler/services/ytdlp.service';

async function testYtdlp() {
  console.log('🧪 Test du service yt-dlp\n');

  const ytdlpService = new YtdlpService();

  // Test 1: YouTube
  console.log('📺 Test YouTube:');
  const youtubeUrl = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
  
  try {
    const metadata = await ytdlpService.getVideoMetadata(youtubeUrl);
    console.log('✅ Métadonnées YouTube récupérées:');
    console.log(`   Titre: ${metadata?.title}`);
    console.log(`   Durée: ${metadata?.duration}s`);
    console.log(`   Thumbnail: ${metadata?.thumbnail ? 'Oui' : 'Non'}`);
    console.log(`   Vues: ${metadata?.viewCount}`);
  } catch (error) {
    console.log('❌ Erreur YouTube:', error.message);
  }

  // Test 2: Dailymotion
  console.log('\n🎬 Test Dailymotion:');
  const dailymotionUrl = 'https://www.dailymotion.com/video/x2jvve';
  
  try {
    const metadata = await ytdlpService.getVideoMetadata(dailymotionUrl);
    console.log('✅ Métadonnées Dailymotion récupérées:');
    console.log(`   Titre: ${metadata?.title}`);
    console.log(`   Durée: ${metadata?.duration}s`);
    console.log(`   Thumbnail: ${metadata?.thumbnail ? 'Oui' : 'Non'}`);
  } catch (error) {
    console.log('❌ Erreur Dailymotion:', error.message);
  }

  // Test 3: Parsing URLs
  console.log('\n🔍 Test parsing URLs:');
  const testUrls = [
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://youtu.be/dQw4w9WgXcQ',
    'https://www.youtube.com/embed/dQw4w9WgXcQ',
    'https://www.dailymotion.com/video/x2jvve',
    'https://dai.ly/x2jvve',
    'https://www.dailymotion.com/embed/video/x2jvve',
  ];

  testUrls.forEach(url => {
    const parsed = ytdlpService.parseVideoUrl(url);
    console.log(`   ${url}`);
    console.log(`     Platform: ${parsed.platform}, ID: ${parsed.id}`);
  });

  // Test 4: Enhancement
  console.log('\n🚀 Test enhancement:');
  const testData = {
    type: 'youtube',
    embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    originalUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail: null,
    title: null,
    duration: null,
    position: 0,
  };

  try {
    const enhanced = await ytdlpService.enhanceVideoData(youtubeUrl, testData);
    console.log('✅ Données enrichies:');
    console.log(`   Titre: ${enhanced.title}`);
    console.log(`   Thumbnail: ${enhanced.thumbnail ? 'Oui' : 'Non'}`);
    console.log(`   Durée: ${enhanced.duration}`);
  } catch (error) {
    console.log('❌ Erreur enhancement:', error.message);
  }

  console.log('\n🎉 Test terminé !');
}

testYtdlp().catch(console.error);
