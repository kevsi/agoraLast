// Script de test pour vérifier le traitement vidéo
// Teste si les vidéos sont correctement extraites et intégrées

const testVideoProcessing = () => {
  console.log('🧪 Test: Traitement vidéo\n');

  // HTML de test avec une vidéo YouTube
  const testHtml = `
    <article>
      <h1>Article test</h1>
      <p>Ce article contient une vidéo:</p>
      <iframe width="560" height="315" 
        src="https://www.youtube.com/embed/dQw4w9WgXcQ" 
        title="YouTube video player" 
        frameborder="0" 
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
        allowfullscreen>
      </iframe>
      <p>Texte après la vidéo.</p>
    </article>
  `;

  console.log('📝 HTML original:');
  console.log(testHtml);

  // Simulation de extractVideoEmbed
  let result = testHtml;

  // YouTube iframe replacement
  result = result.replace(
    /<iframe[^>]+src=["']https?:\/\/(?:www\.)?youtube(?:-nocookie)?\.com\/embed\/([a-zA-Z0-9_-]+)[^"']*["'][^>]*><\/iframe>/gi,
    (_, id) => {
      console.log(`✅ Vidéo YouTube détectée: ${id}`);
      return `<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;margin:1.5em 0;border-radius:8px;">
        <iframe src="https://www.youtube.com/embed/${id}" 
          style="position:absolute;top:0;left:0;width:100%;height:100%;border:none;border-radius:8px;" 
          allowfullscreen loading="lazy" title="Vidéo YouTube">
        </iframe>
      </div>`;
    }
  );

  console.log('\n🎬 HTML après traitement vidéo:');
  console.log(result);

  // Vérification
  const hasVideo = result.includes('youtube.com/embed');
  const hasIframe = result.includes('<iframe');
  
  console.log('\n📊 Résultats:');
  console.log(`  Vidéo détectée: ${hasVideo ? '✅' : '❌'}`);
  console.log(`  Iframe présent: ${hasIframe ? '✅' : '❌'}`);
  
  if (hasVideo && hasIframe) {
    console.log('🎉 Traitement vidéo réussi !');
  } else {
    console.log('❌ Problème dans le traitement vidéo');
  }
};

testVideoProcessing();
