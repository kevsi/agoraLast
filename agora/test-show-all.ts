const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

async function testShowAllArticles() {
  try {
    console.log('🧪 Test: Récupération de TOUS les articles...\n');
    
    // Test avec limite élevée
    console.log('📥 Appel API avec limit=10000...');
    const response = await fetch(`${API_URL}/articles?page=1&limit=10000`);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    
    console.log(`✅ Succès!`);
    console.log(`📊 Articles reçus: ${data.data?.length || 0}`);
    console.log(`📈 Total selon meta: ${data.meta?.total || 0}`);
    console.log(`📄 Page: ${data.meta?.page || 0}`);
    console.log(`📦 Limite: ${data.meta?.limit || 0}`);
    console.log(`📚 Total pages: ${data.meta?.totalPages || 0}`);
    
    // Vérification
    if (data.data && data.data.length > 0) {
      console.log('\n📋 Distribution par zone dans les résultats:');
      const zones: any = {};
      data.data.forEach((article: any) => {
        const zone = article.zone || 'unknown';
        zones[zone] = (zones[zone] || 0) + 1;
      });
      
      Object.entries(zones).forEach(([zone, count]) => {
        console.log(`  ${zone.toUpperCase()}: ${count} articles`);
      });
      
      console.log('\n🔍 Exemples d\'articles:');
      data.data.slice(0, 3).forEach((article: any, idx: number) => {
        console.log(`  ${idx + 1}. ${article.title} (${article.zone})`);
      });
    }
    
  } catch (error: any) {
    console.error('❌ Erreur:', error.message);
  }
}

testShowAllArticles();
