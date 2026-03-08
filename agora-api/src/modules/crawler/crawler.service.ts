import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import axios from 'axios';
import Parser from 'rss-parser';
import * as cheerio from 'cheerio';
import { db } from '../../db';
import { articles } from '../../db/schema';
import { eq } from 'drizzle-orm';
import { SocketGateway } from '../../socket/socket.gateway';

interface RSSFeedConfig {
  url: string;
  urlAlt?: string;
  sourceName: string;
  sourceType: string;
}

// Type de retour pour scrapePage
interface PageData {
  content: string | null;
  image: string | null;
  excerpt: string | null;
}

// Headers pour le scraping
const BROWSER_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
  'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.8,en-US;q=0.7',
  'Accept-Encoding': 'gzip, deflate, br',
  Connection: 'keep-alive',
  'Upgrade-Insecure-Requests': '1',
};

// ZONE MAPPING — source → zone + category (IMMUTABLE)
const ZONE_MAP: Record<string, { zone: string; category: string }> = {
  // PULSE — Actualités uniquement
  newsapi: { zone: 'pulse', category: 'actualite' },
  rss_lemonde: { zone: 'pulse', category: 'france' },
  rss_bbc: { zone: 'pulse', category: 'monde' },
  rss_france24: { zone: 'pulse', category: 'monde' },
  rss_lefigaro: { zone: 'pulse', category: 'france' },
  rss_liberation: { zone: 'pulse', category: 'france' },

  // SAVOIR — Tech uniquement
  rss_techcrunch: { zone: 'savoir', category: 'tech' },
  rss_theverge: { zone: 'savoir', category: 'tech' },
  rss_wired: { zone: 'savoir', category: 'tech' },
  rss_hackernews: { zone: 'savoir', category: 'tech' },
};

@Injectable()
export class CrawlerService implements OnModuleInit {
  private readonly logger = new Logger('Crawler');

  constructor(private readonly socketGateway: SocketGateway) {}

  // Crawl automatique 8s après démarrage
  async onModuleInit() {
    this.logger.log('Crawl initial dans 8s...');
    setTimeout(() => this.triggerAll(), 8000);
  }

  @Cron('0 * * * *')
  async cronNewsAPI() {
    await this.fetchFromNewsAPI();
  }

  @Cron('0 */2 * * *')
  async cronLeMonde() {
    await this.fetchFromLeMonde();
  }

  @Cron('0 */3 * * *')
  async cronTechCrunch() {
    await this.fetchFromTechCrunch();
  }

  @Cron('0 */2 * * *')
  async cronBBC() {
    await this.fetchFromBBC();
  }

  @Cron('0 */3 * * *')
  async cronFrance24() {
    await this.fetchFromFrance24();
  }

  async triggerAll() {
    const results = await Promise.allSettled([
      this.fetchFromNewsAPI(),
      this.fetchFromLeMonde(),
      this.fetchFromTechCrunch(),
      this.fetchFromBBC(),
      this.fetchFromFrance24(),
    ]);
    const ok = results.filter((r) => r.status === 'fulfilled').length;
    const err = results.filter((r) => r.status === 'rejected').length;
    this.logger.log(`Crawl terminé — ${ok} OK, ${err} erreurs`);
  }

  async fetchFromNewsAPI(): Promise<number> {
    let inserted = 0;
    try {
      const { data } = await axios.get(
        `https://newsapi.org/v2/top-headlines?language=fr&pageSize=20&apiKey=${process.env.NEWSAPI_KEY}`,
        { timeout: 15000 }
      );
      if (data.status !== 'ok') {
        this.logger.error(`NewsAPI: ${data.message}`);
        return 0;
      }
      for (const item of data.articles) {
        if (!item.title || item.title === '[Removed]' || !item.url) continue;

        // Récupère le vrai contenu en scrapant la page complète
        await new Promise((r) => setTimeout(r, 500));
        const scraped = await this.scrapePage(item.url);
        
        const finalContent =
          scraped.content ??
          (item.content ? this.textToHTML(item.content) : null) ??
          (item.description ? `<p style="line-height:1.7; margin-bottom:1em;">${item.description}</p>` : null) ??
          `<p style="line-height:1.7; color:#666;">Contenu non disponible. <a href="${item.url}" target="_blank" rel="noopener">Lire sur le site original →</a></p>`;

        // Extrait la meilleure image
        await new Promise((r) => setTimeout(r, 300));
        const coverImage = scraped.image ?? await this.extractBestImage(
          item,
          item.url,
          item.source?.name ?? 'NewsAPI'
        );

        const saved = await this.insertArticle({
          title: item.title.trim(),
          excerpt: scraped.excerpt ?? item.description?.slice(0, 300) ?? '',
          content: finalContent,
          coverImage,
          sourceUrl: item.url,
          sourceName: item.source?.name ?? 'NewsAPI',
          sourceType: 'newsapi',
        });

        if (saved) {
          inserted++;
          this.socketGateway.emitNewArticle(saved);
        }
      }
      this.logger.log(`NewsAPI: ${inserted} nouveaux articles`);
    } catch (err: any) {
      this.logger.error(`NewsAPI: ${err.message}`);
    }
    return inserted;
  }

  private async fetchFromRSS(cfg: {
    url: string;
    urlAlt?: string;
    sourceName: string;
    sourceType: string;
  }): Promise<number> {
    let inserted = 0;
    const parser = new Parser({
      headers: { 'User-Agent': 'Mozilla/5.0 AGORA-Bot/1.0' },
      timeout: 15000,
    });

    try {
      let feed: any;
      try {
        feed = await parser.parseURL(cfg.url);
      } catch (e: any) {
        if (cfg.urlAlt && (e.message.includes('403') || e.message.includes('404'))) {
          this.logger.warn(`${cfg.sourceName}: URL alt utilisée`);
          feed = await parser.parseURL(cfg.urlAlt);
        } else throw e;
      }

      for (const item of feed.items ?? []) {
        if (!item.title) continue;

        // Scrape la page complète pour récupérer le contenu entier
        let scraped = { content: null, image: null, excerpt: null };
        if (item.link) {
          await new Promise((r) => setTimeout(r, 500));
          scraped = await this.scrapePage(item.link);
        }
        
        const finalContent =
          scraped.content ??
          (item['content:encoded'] ? this.textToHTML(item['content:encoded']) : null) ??
          (item.content ? this.textToHTML(item.content) : null) ??
          (item.description ? `<p style="line-height:1.7; margin-bottom:1em;">${item.description}</p>` : null) ??
          (item.contentSnippet ? `<p style="line-height:1.7; margin-bottom:1em;">${item.contentSnippet}</p>` : null) ??
          `<p style="line-height:1.7; color:#666;">Contenu non disponible. <a href="${item.link}" target="_blank" rel="noopener">Lire sur le site original →</a></p>`;

        // Extrait la meilleure image
        await new Promise((r) => setTimeout(r, 300));
        const coverImage = scraped.image ?? await this.extractBestImage(
          item,
          item.link ?? null,
          cfg.sourceName
        );

        const saved = await this.insertArticle({
          title: item.title.trim(),
          excerpt: scraped.excerpt ?? item.contentSnippet?.slice(0, 300) ?? '',
          content: finalContent,
          coverImage,
          sourceUrl: item.link ?? null,
          sourceName: cfg.sourceName,
          sourceType: cfg.sourceType,
        });

        if (saved) {
          inserted++;
          this.socketGateway.emitNewArticle(saved);
        } else {
          this.logger.debug(
            `${cfg.sourceName}: article rejeté: ${item.title?.slice(0, 50)}`
          );
        }
      }
      this.logger.log(`${cfg.sourceName}: ${inserted} nouveaux articles`);
    } catch (err: any) {
      this.logger.error(`${cfg.sourceName}: ${err.message}`);
    }
    return inserted;
  }

  async fetchFromLeMonde(): Promise<number> {
    return this.fetchFromRSS({
      url: 'https://www.lemonde.fr/rss/une.xml',
      urlAlt: 'https://feeds.feedburner.com/lemonde/UXmh',
      sourceName: 'Le Monde',
      sourceType: 'rss_lemonde',
    });
  }

  async fetchFromTechCrunch(): Promise<number> {
    return this.fetchFromRSS({
      url: 'https://techcrunch.com/feed/',
      sourceName: 'TechCrunch',
      sourceType: 'rss_techcrunch',
    });
  }

  async fetchFromBBC(): Promise<number> {
    return this.fetchFromRSS({
      url: 'http://feeds.bbci.co.uk/news/rss.xml',
      sourceName: 'BBC News',
      sourceType: 'rss_bbc',
    });
  }

  async fetchFromFrance24(): Promise<number> {
    return this.fetchFromRSS({
      url: 'https://www.france24.com/fr/rss',
      urlAlt: 'https://www.france24.com/fr/actualites/rss',
      sourceName: 'France 24',
      sourceType: 'rss_france24',
    });
  }

  // SCRAPE COMPLET — Texte + Images dans l'ordre original
  private async scrapePage(url: string): Promise<PageData> {
    try {
      const { data: html } = await axios.get(url, {
        timeout: 12000,
        headers: BROWSER_HEADERS,
        maxRedirects: 5,
      });

      const $ = cheerio.load(html);

      // ── IMAGE COVER (og:image) ──────────────────────────
      const coverImage =
        $('meta[property="og:image"]').attr('content') ??
        $('meta[name="twitter:image"]').attr('content') ??
        $('meta[property="og:image:secure_url"]').attr('content') ??
        null;

      // ── EXCERPT ────────────────────────────────────────
      const excerpt =
        $('meta[property="og:description"]').attr('content') ??
        $('meta[name="description"]').attr('content') ??
        null;

      // ── SUPPRESSION DU BRUIT UI ────────────────────────
      // Retire tout ce qui n'est PAS du contenu éditorial
      $(
        'script, style, noscript, iframe, ' +
        'nav, header, footer, aside, form, ' +

        // Boutons et interactions
        'button, [role="button"], [type="submit"], ' +

        // Cookies et RGPD
        '[class*="cookie"], [class*="gdpr"], [class*="rgpd"], ' +
        '[id*="cookie"], [id*="gdpr"], ' +

        // Publicités
        '[class*=" ad-"], [class*="-ad-"], [class*="advertisement"], ' +
        '[class*="pub-"], [id*="pub-"], [class*="sponsor"], ' +

        // Partage social
        '[class*="social"], [class*="share"], [class*="sharing"], ' +

        // Newsletter / abonnement
        '[class*="newsletter"], [class*="subscribe"], [class*="paywall"], ' +
        '[class*="premium"], [class*="abonnement"], ' +

        // Tags / mots-clés (HORS du contenu)
        '[class*="tags"], [class*="keywords"], [class*="topics"], ' +
        '[class*="breadcrumb"], ' +

        // Sidebar / recommandations
        '[class*="sidebar"], [class*="widget"], [class*="related"], ' +
        '[class*="recommendation"], [class*="also-read"], ' +

        // Commentaires
        '[class*="comment"], [id*="comment"], ' +

        // Lecteurs vidéo embarqués (YouTube etc.)
        '[class*="video-player"], [class*="player-wrapper"], ' +
        '[class*="youtube"], [class*="dailymotion"], [class*="vimeo"], ' +

        // Roles ARIA non-contenu
        '[role="complementary"], [role="navigation"], ' +
        '[role="banner"], [role="contentinfo"], [role="search"]'
      ).remove();

      // ── SÉLECTEURS CONTENU ─────────────────────────────
      const contentSelectors = [
        '[itemprop="articleBody"]',
        'article[class*="article"]',
        'article',
        '[class*="article-body"]',
        '[class*="article__body"]',
        '[class*="articleBody"]',
        '[class*="article-content"]',
        '[class*="article__content"]',
        '[class*="story-body"]',
        '[class*="story__body"]',
        '[class*="post-content"]',
        '[class*="post__content"]',
        '[class*="entry-content"]',
        '[class*="content-body"]',
        'main',
      ];

      let contentEl: any = null;
      for (const sel of contentSelectors) {
        const el = $(sel);
        if (el.length && el.text().trim().length > 400) {
          contentEl = el;
          break;
        }
      }

      if (!contentEl) {
        // Fallback sur body entier si aucun sélecteur ne matche
        contentEl = $('body');
      }

      // ── PATTERNS DE BRUIT TEXTE ────────────────────────
      const NOISE_PATTERNS = [
        /autoriser les cookies/i,
        /mesure d.audience/i,
        /lecteur vid[eé]o/i,
        /extension.*navigateur/i,
        /bloquer.*chargement/i,
        /^R[eé]essayer$/i,
        /accepter.*cookies/i,
        /g[eé]rer.*choix/i,
        /^Partager$/i,
        /^Lire (plus|moins)$/i,
        /^Fermer$/i,
        /^Menu$/i,
        /^Accueil$/i,
        /mots[- ]cl[eé]s associ[eé]s/i,
        /articles (similaires|liés|en rapport)/i,
        /lire aussi/i,
        /à lire aussi/i,
        /sur le même (sujet|thème)/i,
        /article r[eé]serv[eé] aux abonn[eé]s/i,
        /il vous reste/i,
        /% de cet article/i,
        /connectez-vous/i,
        /cr[eé]er un compte/i,
      ];

      // ── EXTRACTION COMPLÈTE : TEXTE + IMAGES ──────────
      // Parcourt CHAQUE nœud enfant dans l'ordre original
      // pour préserver l'entremêlement texte/images

      const blocks: string[] = [];

      const processNode = (el: any) => {
        const tag = el.tagName?.toLowerCase();
        if (!tag) return;

        // ── Images dans le contenu ──
        if (tag === 'img') {
          const src =
            $(el).attr('src') ??
            $(el).attr('data-src') ??       // lazy loading
            $(el).attr('data-lazy-src') ??  // lazy loading
            $(el).attr('data-original') ??  // lazy loading
            null;

          const alt = $(el).attr('alt') ?? '';

          if (src && src.startsWith('http') && !src.includes('pixel') && !src.includes('tracking')) {
            // Filtre les pixels trackers (1x1, très petites images)
            const width = parseInt($(el).attr('width') ?? '100');
            const height = parseInt($(el).attr('height') ?? '100');
            if (width > 50 && height > 50) {
              blocks.push(
                `<figure style="margin: 1.5em 0;">` +
                `<img src="${src}" alt="${alt}" style="max-width:100%; height:auto; border-radius:6px;" loading="lazy" />` +
                (alt ? `<figcaption style="font-size:0.85em; color:#666; margin-top:0.4em; text-align:center;">${alt}</figcaption>` : '') +
                `</figure>`
              );
            }
          }
          return;
        }

        // ── Figure avec image et légende ──
        if (tag === 'figure') {
          const img = $(el).find('img').first();
          const caption = $(el).find('figcaption').first().text().trim();
          const src =
            img.attr('src') ??
            img.attr('data-src') ??
            img.attr('data-lazy-src') ??
            null;

          if (src && src.startsWith('http')) {
            blocks.push(
              `<figure style="margin: 1.5em 0;">` +
              `<img src="${src}" alt="${caption}" style="max-width:100%; height:auto; border-radius:6px;" loading="lazy" />` +
              (caption ? `<figcaption style="font-size:0.85em; color:#666; margin-top:0.4em; text-align:center;">${caption}</figcaption>` : '') +
              `</figure>`
            );
          }
          return;
        }

        // ── Titres ──
        if (['h1', 'h2', 'h3', 'h4'].includes(tag)) {
          const text = $(el).text().replace(/\s+/g, ' ').trim();
          if (!text || text.length < 3) return;
          if (NOISE_PATTERNS.some(p => p.test(text))) return;
          const level = tag === 'h1' ? 'h2' : tag; // h1 → h2 (le vrai h1 c'est le titre de la page)
          blocks.push(`<${level} style="margin-top:1.5em; margin-bottom:0.6em;">${text}</${level}>`);
          return;
        }

        // ── Paragraphes ──
        if (tag === 'p') {
          // Récupère le HTML intérieur pour garder les <img> et <a> imbriqués
          const innerHtml = $(el).html() ?? '';
          const text = $(el).text().replace(/\s+/g, ' ').trim();

          if (!text || text.length < 25) return;
          if (text.split(' ').length < 4) return;
          if (NOISE_PATTERNS.some(p => p.test(text))) return;

          // Si le paragraphe contient une image imbriquée, garde le HTML complet
          if (innerHtml.includes('<img')) {
            // Traite les images imbriquées dans <p>
            const cleanedInner = innerHtml.replace(
              /<img([^>]+)>/gi,
              (match: string, attrs: string) => {
                const srcMatch = attrs.match(/src=["']([^"']+)[""]/);
                const altMatch = attrs.match(/alt=["']([^"']*)[""]/);
                const src = srcMatch?.[1] ?? '';
                const alt = altMatch?.[1] ?? '';
                if (!src.startsWith('http')) return '';
                return `<img src="${src}" alt="${alt}" style="max-width:100%; height:auto; border-radius:6px; margin: 0.5em 0;" loading="lazy" />`;
              }
            );
            blocks.push(`<p style="line-height:1.7; margin-bottom:1em;">${cleanedInner}</p>`);
          } else {
            blocks.push(`<p style="line-height:1.7; margin-bottom:1em;">${text}</p>`);
          }
          return;
        }

        // ── Citations ──
        if (tag === 'blockquote') {
          const text = $(el).text().replace(/\s+/g, ' ').trim();
          if (!text || text.length < 20) return;
          if (NOISE_PATTERNS.some(p => p.test(text))) return;
          blocks.push(
            `<blockquote style="border-left:3px solid #facc15; margin:1.5em 0; padding:0.8em 1.2em; color:#555; font-style:italic;">` +
            `${text}` +
            `</blockquote>`
          );
          return;
        }

        // ── Listes ──
        if (tag === 'ul' || tag === 'ol') {
          const items: string[] = [];
          $(el).find('li').each((_: any, li: any) => {
            const text = $(li).text().replace(/\s+/g, ' ').trim();
            if (text && text.length > 10 && !NOISE_PATTERNS.some(p => p.test(text))) {
              items.push(`<li style="margin-bottom:0.5em;">${text}</li>`);
            }
          });
          if (items.length > 0) {
            const listTag = tag === 'ol' ? 'ol' : 'ul';
            blocks.push(
              `<${listTag} style="margin:1em 0; padding-left:2em;">` +
              items.join('') +
              `</${listTag}>`
            );
          }
          return;
        }

        // ── Divs et sections — descend récursivement ──
        if (['div', 'section', 'main', 'article'].includes(tag)) {
          $(el).children().each((_: any, child: any) => {
            processNode(child);
          });
          return;
        }
      };

      // Lance le traitement sur le contenu sélectionné
      contentEl.children().each((_: any, el: any) => {
        processNode(el);
      });

      // ── VALIDATION FINALE ──────────────────────────────
      const textBlocks = blocks.filter(b =>
        b.startsWith('<p') || b.startsWith('<h') || b.startsWith('<blockquote')
      );

      // Si pas assez de contenu texte → fallback sur tous les <p> de la page
      if (textBlocks.length < 2) {
        const fallback: string[] = [];
        $('p').each((_: any, el: any) => {
          const text = $(el).text().replace(/\s+/g, ' ').trim();
          if (
            text.length > 80 &&
            text.split(' ').length >= 8 &&
            !NOISE_PATTERNS.some(p => p.test(text))
          ) {
            fallback.push(`<p style="line-height:1.7; margin-bottom:1em;">${text}</p>`);
          }
        });

        if (fallback.length >= 2) {
          return {
            image:   coverImage?.startsWith('http') ? coverImage : null,
            excerpt: excerpt?.slice(0, 300) ?? null,
            content: fallback.slice(0, 30).join(''),
          };
        }

        return {
          image:   coverImage?.startsWith('http') ? coverImage : null,
          excerpt: excerpt?.slice(0, 300) ?? null,
          content: null,
        };
      }

      return {
        image:   coverImage?.startsWith('http') ? coverImage : null,
        excerpt: excerpt?.slice(0, 300) ?? null,
        content: blocks.join(''),  // Texte + images dans l'ordre original
      };

    } catch (err: any) {
      this.logger.warn(`scrapePage failed (${url.slice(0, 60)}): ${err.message}`);
      return { content: null, image: null, excerpt: null };
    }
  }

  // Type de retour pour scrapePage
  private textToHTML(text: string): string {
    item: any,
    sourceUrl: string | null,
    sourceName: string
  ): Promise<string | null> {
    // Priorité 1 : image RSS media
    const rssImage =
      item['media:content']?.['$']?.url ??
      item['media:content']?.[0]?.['$']?.url ??
      item['media:thumbnail']?.['$']?.url ??
      item.enclosure?.url ??
      null;

    if (rssImage && typeof rssImage === 'string' && rssImage.startsWith('http')) {
      return rssImage;
    }

    // Priorité 2 : première image dans content:encoded
    const contentImg =
      item['content:encoded']?.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1] ??
      null;

    if (contentImg && typeof contentImg === 'string' && contentImg.startsWith('http')) {
      return contentImg;
    }

    // Priorité 3 & 4 : og:image et twitter:image en scrapant
    if (sourceUrl) {
      try {
        const { data: html } = await axios.get(sourceUrl, {
          timeout: 8000,
          headers: { 'User-Agent': 'Mozilla/5.0 AGORA-Bot/1.0' },
        });

        // og:image
        const ogImage = html.match(
          /<meta[^>]*property="og:image"[^>]*content="([^"]+)"/i
        )?.[1] ?? null;
        if (ogImage && typeof ogImage === 'string' && ogImage.startsWith('http')) {
          return ogImage;
        }

        // twitter:image
        const twitterImage = html.match(
          /<meta[^>]*name="twitter:image"[^>]*content="([^"]+)"/i
        )?.[1] ?? null;
        if (twitterImage && typeof twitterImage === 'string' && twitterImage.startsWith('http')) {
          return twitterImage;
        }
      } catch {
        // continue
      }
    }

    // Priorité 5 : image par défaut selon source
    return this.getDefaultImage(sourceName);
  }

  private getDefaultImage(sourceName: string): string {
    const defaults: Record<string, string> = {
      'Le Monde': '/og/og-default-pulse.svg',
      'BBC News': '/og/og-default-pulse.svg',
      'France 24': '/og/og-default-pulse.svg',
      TechCrunch: '/og/og-default-savoir.svg',
      'The Verge': '/og/og-default-savoir.svg',
    };
    return defaults[sourceName] ?? '/og/og-default.svg';
  }

  private async insertArticle(data: {
    title: string;
    excerpt: string;
    content: string;
    coverImage: string | null;
    sourceUrl: string | null;
    sourceName: string;
    sourceType: string;
  }) {
    try {
      // SOLUTION 2 — Zone mapping strict : JAMAIS d'avis, place, forum
      const zoneMap = ZONE_MAP[data.sourceType];
      if (!zoneMap) {
        this.logger.error(`insertArticle: sourceType inconnu: ${data.sourceType}`);
        return null;
      }

      const { zone, category } = zoneMap;

      // Zones réservées au crawler uniquement
      if (['avis', 'place', 'forum'].includes(zone)) {
        this.logger.error(`insertArticle: zone '${zone}' interdite au crawler`);
        return null;
      }

      // Vérifie doublon sourceUrl
      if (data.sourceUrl) {
        const dup = await db
          .select({ id: articles.id })
          .from(articles)
          .where(eq(articles.sourceUrl, data.sourceUrl))
          .limit(1);
        if (dup.length) {
          this.logger.debug(
            `insertArticle: doublon sourceUrl (${data.sourceName})`
          );
          return null;
        }
      }

      // Vérifie doublon titre
      const dup2 = await db
        .select({ id: articles.id })
        .from(articles)
        .where(eq(articles.title, data.title))
        .limit(1);
      if (dup2.length) {
        this.logger.debug(`insertArticle: doublon titre (${data.sourceName})`);
        return null;
      }

      const slug = `${this.slugify(data.title)}-${Date.now()}`;
      const favicon = this.getFavicon(data.sourceName);

      const [article] = await db
        .insert(articles)
        .values({
          title: data.title,
          slug,
          content: data.content || '<p>Contenu non disponible.</p>',
          excerpt: data.excerpt || '',
          zone: zone as 'pulse' | 'savoir' | 'avis' | 'forum' | 'place',
          category,
          status: 'published',
          coverImage: data.coverImage,
          readTime: this.readTime(data.content),
          authorId: null,
          isExternal: true,
          sourceName: data.sourceName,
          sourceUrl: data.sourceUrl,
          sourceType: data.sourceType,
          sourceFavicon: favicon,
          publishedAt: new Date(),
          createdAt: new Date(),
        })
        .returning();

      this.logger.log(
        `💾 "${article.title.slice(0, 50)}" — ${data.sourceName} (${zone})`
      );
      return article;
    } catch (err: any) {
      this.logger.error(
        `insertArticle: ${err.message} — titre: ${data.title?.slice(0, 40)}`
      );
      return null;
    }
  }

  private textToHTML(text: string): string {
    if (!text) return '<p>Contenu non disponible.</p>';
    const clean = text
      .replace(/\[\+\d+ chars?\]/g, '')
      .replace(/<!\[CDATA\[(.*?)\]\]>/gs, '$1')
      .trim();
    if (!clean) return '<p>Contenu non disponible.</p>';
    if (clean.startsWith('<')) return clean;

    const lines = clean.split('\n').filter((l) => l.trim());
    const html: string[] = [];
    let currentList: string[] = [];
    let inParagraph = false;
    let paragraphLines: string[] = [];

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) {
        // Ligne vide : finit le paragraphe courant
        if (paragraphLines.length > 0) {
          html.push(`<p>${paragraphLines.join(' ')}</p>`);
          paragraphLines = [];
          inParagraph = false;
        }
        if (currentList.length > 0) {
          html.push(`<ul>${currentList.map((li) => `<li>${li}</li>`).join('')}</ul>`);
          currentList = [];
        }
        continue;
      }

      // Détecte les listes à puces et numérotées
      const bulletMatch = trimmed.match(/^[-•*]\s+(.+)$/);
      const numberedMatch = trimmed.match(/^\d+[\.\)]\s+(.+)$/);

      if (bulletMatch || numberedMatch) {
        if (paragraphLines.length > 0) {
          html.push(`<p>${paragraphLines.join(' ')}</p>`);
          paragraphLines = [];
          inParagraph = false;
        }
        const itemText = (bulletMatch || numberedMatch)![1];
        currentList.push(itemText);
        continue;
      }

      // Fin de liste
      if (currentList.length > 0 && !bulletMatch && !numberedMatch) {
        html.push(`<ul>${currentList.map((li) => `<li>${li}</li>`).join('')}</ul>`);
        currentList = [];
      }

      // Détecte les en-têtes (lignes courtes en majuscules ou patterns courants)
      const isHeading =
        (trimmed.length < 80 &&
          !trimmed.endsWith('.') &&
          trimmed === trimmed.toUpperCase() &&
          trimmed.length > 5) ||
        trimmed.match(/^(chapitre|partie|section|introduction|conclusion)[\s:]/i) ||
        trimmed.match(/^([\w\s]+?)\s*:\s*$/) ||
        (trimmed.match(/^[A-Z]/) && trimmed.match(/[?!:—–-]$/) && trimmed.length < 100);

      if (isHeading) {
        if (paragraphLines.length > 0) {
          html.push(`<p>${paragraphLines.join(' ')}</p>`);
          paragraphLines = [];
        }
        // Formatte les en-têtes avec bold et une taille raisonnable
        const cleanHeading = trimmed.replace(/:\s*$/, '');
        html.push(`<h3 style="margin-top: 1em; margin-bottom: 0.5em;"><strong>${cleanHeading}</strong></h3>`);
        inParagraph = false;
        continue;
      }

      // Accumule les lignes de paragraphe
      paragraphLines.push(trimmed);
      inParagraph = true;
    }

    // Finalise les structures ouvertes
    if (paragraphLines.length > 0) {
      html.push(`<p>${paragraphLines.join(' ')}</p>`);
    }
    if (currentList.length > 0) {
      html.push(`<ul>${currentList.map((li) => `<li>${li}</li>`).join('')}</ul>`);
    }

    // Ajoute du spacing et des styles de base
    return html
      .join('')
      .replace(/<p>/g, '<p style="line-height: 1.6; margin-bottom: 1em;">')
      .replace(/<ul>/g, '<ul style="margin: 1em 0; padding-left: 2em;">')
      .replace(/<li>/g, '<li style="margin-bottom: 0.5em;">')
      .replace(/<h3/g, '<h3 style="color: #1a1a1a; margin-top: 1.5em; margin-bottom: 0.8em;"');
  }

  private slugify(t: string): string {
    return t
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 80);
  }

  private readTime(content: string): string {
    const words = content.replace(/<[^>]+>/g, '').split(/\s+/).length;
    return `${Math.max(1, Math.round(words / 200))} min`;
  }

  private getFavicon(name: string): string {
    const map: Record<string, string> = {
      'Le Monde': 'https://www.lemonde.fr/favicon.ico',
      'Le Figaro': 'https://www.lefigaro.fr/favicon.ico',
      'France 24': 'https://www.france24.com/favicon.ico',
      'BBC News': 'https://www.bbc.co.uk/favicon.ico',
      'TechCrunch': 'https://techcrunch.com/favicon.ico',
      'The Verge': 'https://www.theverge.com/favicon.ico',
    };
    return (
      map[name] ??
      `https://www.google.com/s2/favicons?domain=${encodeURIComponent(name)}&sz=32`
    );
  }
}
