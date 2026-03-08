import { Injectable, Logger, Inject } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import axios from 'axios';
import Parser from 'rss-parser';
import { db } from '../../db';
import { articles, users } from '../../db/schema';
import { eq } from 'drizzle-orm';
import sanitizeHtml from 'sanitize-html';
import { UploadService } from '../upload/upload.service';
import { SocketGateway } from '../../socket/socket.gateway';

interface NewsAPIArticle {
  source: { id: string; name: string };
  author: string;
  title: string;
  description: string;
  url: string;
  urlToImage: string;
  publishedAt: string;
  content: string;
}

interface RSSFeedConfig {
  url: string;
  sourceName: string;
  sourceType: string;
  zone: string;
  category: string;
}

@Injectable()
export class CrawlerService {
  private readonly logger = new Logger(CrawlerService.name);
  private readonly newsApiKey = process.env.NEWSAPI_KEY;
  private readonly newsApiUrl = process.env.NEWSAPI_URL || 'https://newsapi.org/v2/top-headlines';
  private rssParser = new Parser({
    headers: { 'User-Agent': 'AGORA-Bot/1.0' },
    timeout: 15000,
  });

  constructor(
    private readonly uploadService: UploadService,
    private readonly socketGateway: SocketGateway,
  ) {}

  // ─── NEWSAPI — TOUTES LES HEURES ────────
  @Cron('0 * * * *')
  async fetchFromNewsAPI(): Promise<void> {
    this.log('NewsAPI', 'Démarrage...');
    try {
      const url = `${this.newsApiUrl}?language=fr&pageSize=20&apiKey=${this.newsApiKey}`;
      const { data } = await axios.get(url, { 
        timeout: 10000,
        headers: { 'User-Agent': 'AGORA-Bot/1.0' }
      });

      if (data.status !== 'ok') {
        throw new Error(data.message || 'NewsAPI error');
      }

      let inserted = 0;
      for (const item of data.articles || []) {
        if (!item.title || item.title === '[Removed]') continue;

        const saved = await this.insertArticle({
          title: item.title,
          excerpt: item.description ?? '',
          content: this.textToHTML(item.content ?? item.description ?? ''),
          coverImage: item.urlToImage ?? null,
          sourceUrl: item.url,
          sourceName: item.source?.name ?? 'NewsAPI',
          sourceType: 'newsapi',
          zone: 'pulse',
          category: this.categorizeSource(item.source?.name ?? ''),
          publishedAt: item.publishedAt ? new Date(item.publishedAt) : new Date(),
        });
        if (saved) {
          inserted++;
          this.socketGateway.emitNewArticle(saved);
        }
      }
      this.log('NewsAPI', `${inserted} nouveaux articles`);
    } catch (err: any) {
      this.logError('NewsAPI', err.message);
    }
  }

  // ─── LE MONDE RSS — TOUTES LES 2H ──────
  @Cron('0 */2 * * *')
  async fetchFromLeMonde(): Promise<void> {
    await this.fetchFromRSS({
      url: 'https://www.lemonde.fr/rss/une.xml',
      sourceName: 'Le Monde',
      sourceType: 'rss_lemonde',
      zone: 'pulse',
      category: 'france',
    });
  }

  // ─── TECHCRUNCH RSS — TOUTES LES 3H ───
  @Cron('0 */3 * * *')
  async fetchFromTechCrunch(): Promise<void> {
    await this.fetchFromRSS({
      url: 'https://techcrunch.com/feed/',
      sourceName: 'TechCrunch',
      sourceType: 'rss_techcrunch',
      zone: 'savoir',
      category: 'tech',
    });
  }

  // ─── BBC RSS — TOUTES LES 2H ──────────
  @Cron('0 */2 * * *')
  async fetchFromBBC(): Promise<void> {
    await this.fetchFromRSS({
      url: 'http://feeds.bbci.co.uk/news/rss.xml',
      sourceName: 'BBC News',
      sourceType: 'rss_bbc',
      zone: 'pulse',
      category: 'monde',
    });
  }

  // ─── FRANCE24 RSS — TOUTES LES 3H ────
  @Cron('0 */3 * * *')
  async fetchFromFrance24(): Promise<void> {
    await this.fetchFromRSS({
      url: 'https://www.france24.com/fr/rss',
      sourceName: 'France 24',
      sourceType: 'rss_france24',
      zone: 'pulse',
      category: 'monde',
    });
  }

  // ─── FETCH RSS GÉNÉRIQUE ──────────────
  private async fetchFromRSS({
    url,
    sourceName,
    sourceType,
    zone,
    category,
  }: RSSFeedConfig): Promise<void> {
    this.log(sourceName, 'Démarrage...');
    try {
      const feed = await this.rssParser.parseURL(url);
      let inserted = 0;

      for (const item of feed.items || []) {
        if (!item.title) continue;

        const coverImage = this.extractImageFromRSS(item);
        const saved = await this.insertArticle({
          title: item.title.trim(),
          excerpt: item.contentSnippet?.slice(0, 200) ?? '',
          content: this.textToHTML(item.content ?? item.contentSnippet ?? ''),
          coverImage,
          sourceUrl: item.link ?? null,
          sourceName,
          sourceType,
          zone: zone as any,
          category,
          publishedAt: item.pubDate ? new Date(item.pubDate) : new Date(),
        });
        if (saved) {
          inserted++;
          this.socketGateway.emitNewArticle(saved);
        }
      }
      this.log(sourceName, `${inserted} nouveaux articles`);
    } catch (err: any) {
      this.logError(sourceName, err.message);
    }
  }

  // ─── INSERTION EN BASE DE DONNÉES ─────
  private async insertArticle(data: {
    title: string;
    excerpt: string;
    content: string;
    coverImage: string | null;
    sourceUrl: string | null;
    sourceName: string;
    sourceType: string;
    zone: string;
    category: string;
    publishedAt: Date;
  }): Promise<any> {
    try {
      // Vérife doublon par sourceUrl
      if (data.sourceUrl) {
        const existing = await db.query.articles.findFirst({
          where: eq(articles.sourceUrl, data.sourceUrl),
        });
        if (existing) return null;
      }

      // Vérife doublon par titre (sécurité supplémentaire)
      const titleExists = await db.query.articles.findFirst({
        where: eq(articles.title, data.title),
      });
      if (titleExists) return null;

      const adminUser = await db.query.users.findFirst({
        where: eq(users.username, 'agora_admin'),
      });
      if (!adminUser) throw new Error('agora_admin introuvable');

      const slug = this.slugify(data.title) + '-' + Date.now();

      const sanitized = sanitizeHtml(data.content, {
        allowedTags: [
          'h1', 'h2', 'h3', 'p', 'strong', 'em', 'u', 's', 'a',
          'ul', 'ol', 'li', 'blockquote', 'code', 'pre', 'img', 'hr', 'br', 'mark'
        ],
        allowedAttributes: {
          'a': ['href', 'target'],
          'img': ['src', 'alt', 'width', 'height'],
          'code': ['class'],
          'pre': ['class']
        }
      });

      const [article] = await db.insert(articles).values({
        title: data.title,
        slug,
        content: sanitized,
        excerpt: data.excerpt,
        type: 'article' as any,
        zone: data.zone as any,
        status: 'published' as any,
        authorId: adminUser.id,
        coverImage: data.coverImage,
        sourceUrl: data.sourceUrl,
        sourceName: data.sourceName,
        sourceType: data.sourceType,
        isExternal: true,
        publishedAt: data.publishedAt,
        createdAt: new Date(),
        updatedAt: new Date(),
      }).returning();

      return article;
    } catch (err: any) {
      this.logError('insertArticle', err.message);
      return null;
    }
  }

  // ─── UTILITAIRES PRIVÉS ───────────────

  private textToHTML(text: string): string {
    if (!text) return '<p>Contenu non disponible.</p>';

    // Nettoie les balises residuelles NewsAPI ([+X chars])
    const cleaned = text.replace(/\[\+\d+ chars?\]/g, '').trim();

    return cleaned
      .split(/\n\n+/)
      .filter(Boolean)
      .map(block => {
        block = block.trim();
        if (!block) return '';

        // Titres détectés (ligne courte)
        if (block.length < 80 && !block.endsWith('.') && !block.endsWith(',')) {
          return `<h3>${this.escapeHtml(block)}</h3>`;
        }

        // Listes détectées
        if (block.startsWith('- ') || block.startsWith('• ')) {
          const items = block.split('\n')
            .filter(l => l.trim())
            .map(l => `<li>${this.escapeHtml(l.replace(/^[-•]\s*/, '').trim())}</li>`)
            .join('');
          return `<ul>${items}</ul>`;
        }

        return `<p>${this.escapeHtml(block)}</p>`;
      })
      .join('');
  }

  private extractImageFromRSS(item: any): string | null {
    // Essaie plusieurs emplacements selon le flux
    return item['media:content']?.['$']?.url
      ?? item['media:thumbnail']?.['$']?.url
      ?? item.enclosure?.url
      ?? item['content:encoded']?.match(/<img[^>]+src="([^"]+)"/)?.[1]
      ?? null;
  }

  private slugify(title: string): string {
    return title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 80);
  }

  private categorizeSource(sourceName: string): string {
    const lower = sourceName.toLowerCase();

    if (['techcrunch', 'the verge', 'wired', 'ars technica'].some(s => lower.includes(s)))
      return 'tech';
    if (['le monde', 'le figaro', 'liberation', "l'obs"].some(s => lower.includes(s)))
      return 'france';
    if (['bbc', 'reuters', 'ap news', 'associated press'].some(s => lower.includes(s)))
      return 'monde';
    if (['bloomberg', 'les echos', 'capital'].some(s => lower.includes(s)))
      return 'economie';

    return 'actualite';
  }

  private escapeHtml(text: string): string {
    const map: { [key: string]: string } = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    };
    return text.replace(/[&<>"']/g, char => map[char]);
  }

  private log(source: string, msg: string): void {
    const time = new Date().toLocaleTimeString('fr-FR');
    console.log(`[Crawler] [${source}] ${msg} — ${time}`);
  }

  private logError(source: string, msg: string): void {
    console.error(`[Crawler] ❌ [${source}] ${msg}`);
  }

  // ─── DÉCLENCHEMENT MANUEL (ADMIN) ─────
  async triggerAll(): Promise<void> {
    await Promise.allSettled([
      this.fetchFromNewsAPI(),
      this.fetchFromLeMonde(),
      this.fetchFromTechCrunch(),
      this.fetchFromBBC(),
      this.fetchFromFrance24(),
    ]);
  }

  async testCrawler(): Promise<{ message: string; inserted: number }> {
    this.logger.log('[Crawler] Test manuel déclenché');
    await this.triggerAll();
    return { message: 'Crawler exécuté', inserted: 0 };
  }
}
