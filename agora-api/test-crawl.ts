import axios from 'axios';
import Parser from 'rss-parser';

async function test() {
  const newsapiKey = '4e1e973a6e864077af71cda91adc07e2';
  
  console.log('\n=== TEST 1: NewsAPI ===');
  try {
    const res = await axios.get('https://newsapi.org/v2/everything', {
      params: {
        q: 'france',
        sortBy: 'publishedAt',
        language: 'fr',
        pageSize: 5,
        apiKey: newsapiKey
      },
      timeout: 10000,
      headers: { 'User-Agent': 'test' }
    });
    console.log('✅ NewsAPI OK - Status:', res.status);
    console.log('   Articles found:', res.data.articles?.length ?? 0);
    if (res.data.articles?.length) {
      console.log('   First article:', res.data.articles[0].title);
    }
  } catch (err: any) {
    console.log('❌ NewsAPI ERROR:', err.response?.status, err.response?.data?.message || err.message);
  }

  console.log('\n=== TEST 2: Le Monde RSS ===');
  try {
    const parser = new Parser({ headers: { 'User-Agent': 'Mozilla/5.0' }, timeout: 15000 });
    const feed = await parser.parseURL('https://www.lemonde.fr/rss/une.xml');
    console.log('✅ Le Monde RSS OK');
    console.log('   Title:', feed.title);
    console.log('   Items found:', feed.items?.length ?? 0);
    if (feed.items?.length) {
      console.log('   First item:', feed.items[0].title?.slice(0, 50));
    }
  } catch (err: any) {
    console.log('❌ Le Monde RSS ERROR:', err.message);
  }

  console.log('\n=== TEST 3: TechCrunch RSS ===');
  try {
    const parser = new Parser({ headers: { 'User-Agent': 'Mozilla/5.0' }, timeout: 15000 });
    const feed = await parser.parseURL('https://techcrunch.com/feed/');
    console.log('✅ TechCrunch RSS OK');
    console.log('   Title:', feed.title);
    console.log('   Items found:', feed.items?.length ?? 0);
  } catch (err: any) {
    console.log('❌ TechCrunch RSS ERROR:', err.message);
  }

  console.log('\n=== TEST 4: France24 RSS ===');
  try {
    const parser = new Parser({ headers: { 'User-Agent': 'Mozilla/5.0' }, timeout: 15000 });
    const feed = await parser.parseURL('https://www.france24.com/fr/rss');
    console.log('✅ France24 RSS OK');
    console.log('   Title:', feed.title);
    console.log('   Items found:', feed.items?.length ?? 0);
  } catch (err: any) {
    console.log('❌ France24 RSS ERROR (main URL)');
    try {
      console.log('   Trying alt URL...');
      const parser2 = new Parser({ headers: { 'User-Agent': 'Mozilla/5.0' }, timeout: 15000 });
      const feed = await parser2.parseURL('https://www.france24.com/fr/actualites/rss');
      console.log('✅ France24 RSS alt OK');
      console.log('   Items found:', feed.items?.length ?? 0);
    } catch (e: any) {
      console.log('❌ France24 RSS alt ERROR:', e.message);
    }
  }
}

test().then(() => process.exit(0)).catch(err => {
  console.error(err);
  process.exit(1);
});
