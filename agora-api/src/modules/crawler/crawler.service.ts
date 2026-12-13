import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import * as puppeteer from 'puppeteer';
import { Browser } from 'puppeteer';
import axios from 'axios';
import * as cheerio from 'cheerio';
import Parser from 'rss-parser';
import { SocketGateway } from '../../socket/socket.gateway';
import { db } from '../../db';
import { articles } from '../../db/schema';
import { eq, gte } from 'drizzle-orm';
import { RssParserService } from './services/rss-parser.service';
import { PuppeteerScraperService } from './services/puppeteer-scraper.service';
import { ContentValidatorService } from './services/content-validator.service';
import { ZoneMapperService } from './services/zone-mapper.service';
import { YtdlpService } from './services/ytdlp.service';

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────
interface PageData {
  content: string | null;
  image: string | null;
  excerpt: string | null;
}

interface VideoData {
  type:
    | 'youtube'
    | 'dailymotion'
    | 'vimeo'
    | 'twitter'
    | 'facebook'
    | 'twitch'
    | 'native'
    | 'hls'
    | 'proprietary';
  embedUrl: string;
  originalUrl: string;
  thumbnail: string | null;
  title: string | null;
  duration: string | null;
  position: number;
}

interface RSSConfig {
  url: string;
  urlAlt?: string;
  sourceName: string;
  sourceType: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTES GLOBALES
// ─────────────────────────────────────────────────────────────────────────────
const BROWSER_HEADERS: Record<string, string> = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  Accept:
    'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
  'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.8,en-US;q=0.7',
  'Accept-Encoding': 'gzip, deflate, br',
  Connection: 'keep-alive',
  'Upgrade-Insecure-Requests': '1',
};

// ZONE MAPPING — source → zone + category (IMMUTABLE)

const FAVICON_MAP: Record<string, string> = {
  'Le Monde': 'https://www.lemonde.fr/favicon.ico',
  'Le Figaro': 'https://www.lefigaro.fr/favicon.ico',
  'France 24': 'https://www.france24.com/favicon.ico',
  'BBC News': 'https://www.bbc.co.uk/favicon.ico',
  TechCrunch: 'https://techcrunch.com/favicon.ico',
  'The Verge': 'https://www.theverge.com/favicon.ico',
  'France Info': 'https://www.francetvinfo.fr/favicon.ico',
  'BFM TV': 'https://www.bfmtv.com/favicon.ico',
  LCI: 'https://www.lci.fr/favicon.ico',
  '20 Minutes': 'https://www.20minutes.fr/favicon.ico',
  'Ouest France': 'https://www.ouest-france.fr/favicon.ico',
  RFI: 'https://www.rfi.fr/favicon.ico',
  Reuters: 'https://www.reuters.com/favicon.ico',
  'Courrier International':
    'https://www.courrier-international.com/favicon.ico',
  Euronews: 'https://www.euronews.com/favicon.ico',
  'AP News': 'https://apnews.com/favicon.ico',
  'Deutsche Welle': 'https://www.dw.com/favicon.ico',
  'Al Jazeera': 'https://www.aljazeera.com/favicon.ico',
  'Ars Technica': 'https://arstechnica.com/favicon.ico',
  '01net': 'https://www.01net.com/favicon.ico',
  Numerama: 'https://www.numerama.com/favicon.ico',
  Clubic: 'https://www.clubic.com/favicon.ico',
  Korben: 'https://korben.info/favicon.ico',
  'Journal du Geek': 'https://www.journaldugeek.com/favicon.ico',
  'Hacker News': 'https://news.ycombinator.com/favicon.ico',
  SeLoger: 'https://www.seloger.com/favicon.ico',
  PAP: 'https://www.pap.fr/favicon.ico',
  'Le Figaro Immobilier': 'https://immobilier.lefigaro.fr/favicon.ico',
  Cadremploi: 'https://www.cadremploi.fr/favicon.ico',
  'Welcome to the Jungle': 'https://www.welcometothejungle.com/favicon.ico',
  Monster: 'https://www.monster.fr/favicon.ico',
  AlloCiné: 'https://www.allocine.fr/favicon.ico',
  'Jeuxvideo.com': 'https://www.jeuxvideo.com/favicon.ico',
  'Slate.fr': 'https://www.slate.fr/favicon.ico',
  'Les Inrocks': 'https://www.lesinrocks.com/favicon.ico',
  "L'Équipe": 'https://www.lequipe.fr/favicon.ico',
  'RMC Sport': 'https://rmcsport.bfmtv.com/favicon.ico',
  Eurosport: 'https://www.eurosport.fr/favicon.ico',
  'Futura Sciences': 'https://www.futura-sciences.com/favicon.ico',
  'Reddit France': 'https://www.reddit.com/favicon.ico',
};

const DEFAULT_IMAGE_MAP: Record<string, string> = {
  'Le Monde': '/og/og-default-pulse.svg',
  'BBC News': '/og/og-default-pulse.svg',
  'France 24': '/og/og-default-pulse.svg',
  TechCrunch: '/og/og-default-savoir.svg',
  'The Verge': '/og/og-default-savoir.svg',
};

const ARTICLE_SELECTORS = [
  '[itemprop="articleBody"]',
  '[data-component="article-body"]',
  '[data-testid="article-body"]',
  '[data-module="ArticleBody"]',
  'article[class*="article"]',
  'article[class*="post"]',
  'article[class*="content"]',
  '[class*="article-body"]',
  '[class*="article-content"]',
  '[class*="article-text"]',
  '[class*="post-body"]',
  '[class*="post-content"]',
  '[class*="entry-content"]',
  '[class*="story-body"]',
  '[class*="story-content"]',
  '[class*="content-body"]',
  '[class*="main-content"]',
  'article',
];

const NOISE_SELECTORS = [
  '[class*="related"]',
  '[class*="similar"]',
  '[class*="recommended"]',
  '[class*="suggestion"]',
  '[class*="vous-aimerez"]',
  '[class*="a-lire"]',
  '[class*="a-voir"]',
  '[class*="lire-aussi"]',
  '[class*="read-more"]',
  '[class*="read-next"]',
  '[class*="more-stories"]',
  '[class*="more-articles"]',
  '[class*="next-article"]',
  '[class*="prev-article"]',
  '[id*="related"]',
  '[id*="recommended"]',
  '[id*="suggestions"]',
  '[class*="widget"]',
  '[class*="sidebar"]',
  '[class*="teaser"]',
  '[class*="promo"]',
  '[class*="banner"]',
  '[class*="newsletter"]',
  '[class*="subscribe"]',
  '[class*="abonnement"]',
  '[class*="inscription"]',
  '[class*="sponsored"]',
  '[class*="partner"]',
  '[class*="partenaire"]',
  '[class*="publi"]',
  '[class*="advertorial"]',
  '[class*="taboola"]',
  '[class*="outbrain"]',
  '[class*="dianomi"]',
  '[data-module*="related"]',
  '[data-type="related"]',
  '[class*="breadcrumb"]',
  '[class*="pagination"]',
  '[class*="article-nav"]',
  '[class*="author-bio"]',
  '[class*="about-author"]',
  '[class*="author-box"]',
  '[class*="comments"]',
  '[class*="commentaires"]',
  '[id*="comments"]',
  '[id*="disqus"]',
  '[class*="article-footer"]',
  '[class*="post-footer"]',
  '[class*="article-bottom"]',
  '[class*="tags"]',
  '[class*="topics"]',
  '[class*="mots-cles"]',
  '[class*="share"]',
  '[class*="partage"]',
  '[class*="social"]',
];

const NOISE_HEADING_PATTERNS = [
  /à lire aussi/i,
  /lire aussi/i,
  /à voir aussi/i,
  /vous aimerez/i,
  /vous pourriez aimer/i,
  /articles? (similaires?|connexes?|liés?)/i,
  /sur le même (sujet|thème)/i,
  /dans la même (catégorie|rubrique)/i,
  /recommandé(s)? pour vous/i,
  /nos? recommandations?/i,
  /related (articles?|stories?|posts?)/i,
  /you (may|might) also (like|enjoy)/i,
  /more (from|on|like) this/i,
  /read (more|next|also)/i,
  /further reading/i,
  /trending now/i,
  /most (popular|read|viewed)/i,
  /top stories/i,
  /sponsored content/i,
  /contenu sponsorisé/i,
  /publicité/i,
];

const NOISE_TEXT_PATTERNS = [
  /autoriser les cookies/i,
  /lecteur vidéo/i,
  /^Partager$/i,
  /^Lire (plus|moins)$/i,
  /mots[ -]clés/i,
  /à lire aussi/i,
  /article réservé/i,
  /il vous reste/i,
  /connectez-vous/i,
  /s'abonner/i,
  /^publicité$/i,
  /^advertisement$/i,
  /réservé aux abonnés/i,
];

const PLACEHOLDER_PATTERNS = [
  /placeholder/i,
  /no[-_]image/i,
  /default[-_]image/i,
  /blank\./i,
  /pixel\.(gif|png)/i,
  /spacer\.(gif|png)/i,
  /1x1/i,
  /tracking/i,
  /beacon/i,
];

/**
 * Vignettes de page que les sélecteurs de contenu attrapent dans le corps :
 * favicon, bandeau partenaire, encart « premium » du site, logo PWA. Mesuré
 * sur 71 images fraîchement crawlées : 32 provenaient de quatre blocs
 * promotionnels répétés, affichés entre deux paragraphes de l'article.
 *
 * Les motifs portent sur un **segment de dossier** ou sur l'alt, jamais sur
 * un simple mot du nom de fichier : une image d'article nommée
 * `...Nouvelle-publicite-Intermarche...` doit rester (cas BFM TV mesuré).
 */
const JUNK_IMAGE_URL_PATTERNS = [
  /\.ico(\?|$)/i,
  /favicon/i,
  /(\/|[-_])pwa([-_/.?]|$)/i,
  /(^|\/)(ads?|adserver|advert|advertising|pub|sponsor|sponsors|partenaires?|banners?|premium)\//i,
];

/** Alt qui ne désigne pas un sujet d'article mais une marque ou un logo. */
const JUNK_IMAGE_ALT_PATTERNS = [
  /partenaire|sponsor|publicit|advert/i,
  /\blogo\b/i,
];

const PAYWALL_PATTERNS = [
  /lecture du monde en cours/i,
  /vous ne pouvez lire/i,
  /votre abonnement/i,
  /accès non autorisé/i,
  /article réservé aux abonné/i,
  /connectez-vous/i,
  /cet article est réservé/i,
];

const NO_RETRY_HTTP_CODES = [401, 403, 404, 410, 451];

/**
 * Longueur minimale d'un article crawlé, indépendante du score de pertinence.
 * Le score accorde des points à une couverture distante ; sans ce plancher,
 * un simple chapô de flux (161 caractères mesurés en base) passait la barre.
 */
const MIN_ARTICLE_WORDS = 120;
import { ZONE_MAP } from './zoneMap';
import { logMetric, metrics } from './metrics';
import { handleCrawlerError } from './errorHandler';
import { validateArticleInput } from './validation';

// ─────────────────────────────────────────────────────────────────────────────
// SERVICE
// ─────────────────────────────────────────────────────────────────────────────
@Injectable()
export class CrawlerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger('Crawler');
  private browser: Browser | null = null;
  private puppeteerQueue: Promise<void> = Promise.resolve();
  private redis: any = null;
  private readonly SCRAPE_CACHE_TTL = 60 * 60 * 24; // 24h

  constructor(
    private readonly socketGateway: SocketGateway,
    // New sub-services injected for better architecture
    private readonly rssParserService: RssParserService,
    private readonly puppeteerScraperService: PuppeteerScraperService,
    private readonly contentValidatorService: ContentValidatorService,
    private readonly zoneMapperService: ZoneMapperService,
    private readonly ytdlpService: YtdlpService,
  ) {}

  // ── LIFECYCLE ──────────────────────────────────────────────────────────────
  async onModuleInit() {
    this.logger.log('Crawl initial dans 8s...');
    setTimeout(() => this.triggerAll(), 8000);
  }

  async onModuleDestroy() {
    if (this.browser) {
      try {
        await this.browser.close();
        this.browser = null;
        this.logger.log('Puppeteer browser fermé proprement');
      } catch (err: any) {
        this.logger.error(`Erreur fermeture browser: ${err.message}`);
      }
    }
    if (this.redis) {
      try {
        await this.redis.quit();
        this.redis = null;
        this.logger.log('Redis crawler fermé proprement');
      } catch {
        /* ignore */
      }
    }
  }

  // ── REDIS ──────────────────────────────────────────────────────────────────
  private async getRedis(): Promise<any> {
    if (this.redis) return this.redis;
    try {
      const IORedis = require('ioredis');
      const RedisClient = IORedis.default ?? IORedis;
      this.redis = new RedisClient(
        process.env.REDIS_URL ?? 'redis://localhost:6379',
        {
          maxRetriesPerRequest: 1,
          connectTimeout: 3000,
          lazyConnect: true,
        },
      );
      await this.redis.connect();
      this.logger.log('Redis cache crawler connecté');
    } catch (err: any) {
      this.logger.warn(`Redis indisponible — crawl sans cache: ${err.message}`);
      this.redis = null;
    }
    return this.redis;
  }

  private async cacheResult(key: string, data: PageData): Promise<void> {
    try {
      const redis = await this.getRedis();
      if (redis)
        await redis.setex(key, this.SCRAPE_CACHE_TTL, JSON.stringify(data));
    } catch {
      /* ignore */
    }
  }

  // ── CRONS — Sources existantes ─────────────────────────────────────────────
  @Cron('0 * * * *')
  async cronNewsAPI() {
    this.logger.warn(
      'NewsAPI désactivé — clé invalide, vérifier NEWSAPI_KEY dans .env',
    );
  }

  @Cron('0 */2 * * *') async cronLeMonde() {
    await this.fetchFromLeMonde();
  }
  @Cron('0 */3 * * *') async cronTechCrunch() {
    await this.fetchFromTechCrunch();
  }
  @Cron('0 */2 * * *') async cronBBC() {
    await this.fetchFromBBC();
  }
  @Cron('0 */3 * * *') async cronFrance24() {
    await this.fetchFromFrance24();
  }

  // ── CRONS — Pulse FR ───────────────────────────────────────────────────────
  @Cron('30 * * * *') async cronFranceInfo() {
    await this.fetchFromFranceInfo();
  }
  @Cron('30 * * * *') async cronBFMTV() {
    await this.fetchFromBFMTV();
  }
  @Cron('0 */2 * * *') async cron20Minutes() {
    this.logger.warn('20 Minutes désactivé — 403 error');
  }
  @Cron('0 */2 * * *') async cronLCI() {
    await this.fetchFromLCI();
  }
  @Cron('0 */2 * * *') async cronOuestFrance() {
    await this.fetchFromOuestFrance();
  }
  @Cron('0 */2 * * *') async cronRFI() {
    await this.fetchFromRFI();
  }
  @Cron('0 */2 * * *') async cronReuters() {
    this.logger.warn('Reuters désactivé — 403 error');
  }
  @Cron('0 */2 * * *') async cronCourrierInternational() {
    await this.fetchFromCourrierInternational();
  }

  // ── CRONS — Pulse Monde ────────────────────────────────────────────────────
  @Cron('30 */2 * * *') async cronEuronews() {
    await this.fetchFromEuronews();
  }
  @Cron('30 */2 * * *') async cronAPNews() {
    this.logger.warn('AP News désactivé — aucun flux accessible');
  }
  @Cron('30 */2 * * *') async cronDW() {
    await this.fetchFromDW();
  }
  @Cron('30 */2 * * *') async cronAlJazeera() {
    await this.fetchFromAlJazeera();
  }

  // ── CRONS — Savoir Tech ────────────────────────────────────────────────────
  @Cron('0 */3 * * *') async cronTheVerge() {
    await this.fetchFromTheVerge();
  }
  @Cron('0 */3 * * *') async cronArsTechnica() {
    await this.fetchFromArsTechnica();
  }
  @Cron('0 */3 * * *') async cron01net() {
    await this.fetchFrom01net();
  }
  @Cron('0 */3 * * *') async cronNumerama() {
    await this.fetchFromNumerama();
  }
  @Cron('0 */3 * * *') async cronClubic() {
    await this.fetchFromClubic();
  }
  @Cron('0 */3 * * *') async cronKorben() {
    await this.fetchFromKorben();
  }
  @Cron('0 */3 * * *') async cronJournalDuGeek() {
    await this.fetchFromJournalDuGeek();
  }
  @Cron('0 */3 * * *') async cronHackerNews() {
    await this.fetchFromHackerNews();
  }

  // ── CRONS — Avis / Culture / Sport / Science / Forum ──────────────────────
  @Cron('0 */4 * * *') async cronAllocine() {
    await this.fetchFromAllocine();
  }
  @Cron('0 */4 * * *') async cronJeuxVideo() {
    await this.fetchFromJeuxVideo();
  }
  @Cron('0 */4 * * *') async cronSlate() {
    await this.fetchFromSlate();
  }
  @Cron('0 */4 * * *') async cronLesInrocks() {
    await this.fetchFromLesInrocks();
  }
  @Cron('0 */4 * * *') async cronLEquipe() {
    this.logger.warn("L'Équipe désactivé — 404 error");
  }
  @Cron('0 */4 * * *') async cronRMCSport() {
    await this.fetchFromRMCSport();
  }
  @Cron('0 */4 * * *') async cronEurosport() {
    await this.fetchFromEurosport();
  }
  @Cron('0 */4 * * *') async cronFuturaSciences() {
    await this.fetchFromFuturaSciences();
  }
  @Cron('0 */4 * * *') async cronRedditFrance() {
    await this.fetchFromRedditFrance();
  }

  // ── SOURCES — Pulse FR ─────────────────────────────────────────────────────
  async fetchFromFranceInfo() {
    return this.fetchFromRSS({
      url: 'https://www.francetvinfo.fr/rss/monde.xml',
      urlAlt: 'https://www.francetvinfo.fr/rss/economie.xml',
      sourceName: 'France Info',
      sourceType: 'rss_francetvinfo',
    });
  }
  async fetchFromBFMTV() {
    return this.fetchFromRSS({
      url: 'https://www.bfmtv.com/rss/news-24-7/',
      sourceName: 'BFM TV',
      sourceType: 'rss_bfmtv',
    });
  }
  async fetchFromLCI() {
    return this.fetchFromRSS({
      url: 'https://www.lci.fr/rss.xml',
      urlAlt: 'https://www.tf1info.fr/rss.xml',
      sourceName: 'LCI',
      sourceType: 'rss_lci',
    });
  }
  async fetchFromOuestFrance() {
    return this.fetchFromRSS({
      url: 'https://www.ouest-france.fr/rss.xml',
      sourceName: 'Ouest France',
      sourceType: 'rss_ouestfrance',
    });
  }
  async fetchFromRFI() {
    return this.fetchFromRSS({
      url: 'https://www.rfi.fr/fr/rss',
      urlAlt: 'https://www.rfi.fr/fr/podcasts/rss',
      sourceName: 'RFI',
      sourceType: 'rss_rfi',
    });
  }

  // ── SOURCES — Pulse Monde ──────────────────────────────────────────────────
  async fetchFromReuters() {
    return this.fetchFromRSS({
      url: 'https://www.reutersagency.com/feed/?best-topics=top-news&post_type=best',
      urlAlt: 'https://feeds.feedburner.com/reuters/topNews',
      sourceName: 'Reuters',
      sourceType: 'rss_reuters',
    });
  }
  async fetchFromCourrierInternational() {
    return this.fetchFromRSS({
      url: 'https://www.courrier-international.com/rss.xml',
      sourceName: 'Courrier International',
      sourceType: 'rss_courrierint',
    });
  }
  async fetchFromEuronews() {
    return this.fetchFromRSS({
      url: 'https://www.euronews.com/rss?format=mrss&level=theme&name=news',
      urlAlt: 'https://feeds.feedburner.com/euronews/fr/home/',
      sourceName: 'Euronews',
      sourceType: 'rss_euronews',
    });
  }
  async fetchFromAPNews() {
    return this.fetchFromRSS({
      url: 'https://rsshub.app/apnews/topics/apf-topnews',
      urlAlt: 'https://feeds.apnews.com/rss/apf-topnews',
      sourceName: 'AP News',
      sourceType: 'rss_apnews',
    });
  }
  async fetchFromDW() {
    return this.fetchFromRSS({
      url: 'https://www.dw.com/fr/rss/rss',
      urlAlt: 'https://rss.dw.com/rdf/rss-de-all',
      sourceName: 'Deutsche Welle',
      sourceType: 'rss_dw',
    });
  }
  async fetchFromAlJazeera() {
    return this.fetchFromRSS({
      url: 'https://www.aljazeera.com/xml/rss/all.xml',
      sourceName: 'Al Jazeera',
      sourceType: 'rss_aljazeera',
    });
  }

  // ── SOURCES — Savoir Tech ──────────────────────────────────────────────────
  async fetchFromTheVerge() {
    return this.fetchFromRSS({
      url: 'https://www.theverge.com/rss/index.xml',
      sourceName: 'The Verge',
      sourceType: 'rss_theverge',
    });
  }
  async fetchFromArsTechnica() {
    return this.fetchFromRSS({
      url: 'https://feeds.arstechnica.com/arstechnica/index',
      sourceName: 'Ars Technica',
      sourceType: 'rss_arstechnica',
    });
  }
  async fetchFrom01net() {
    return this.fetchFromRSS({
      url: 'https://www.01net.com/feed/',
      sourceName: '01net',
      sourceType: 'rss_01net',
    });
  }
  async fetchFromNumerama() {
    return this.fetchFromRSS({
      url: 'https://www.numerama.com/feed/',
      sourceName: 'Numerama',
      sourceType: 'rss_numerama',
    });
  }
  async fetchFromClubic() {
    return this.fetchFromRSS({
      url: 'https://www.clubic.com/feed/article.rss',
      urlAlt: 'https://www.clubic.com/rss.xml',
      sourceName: 'Clubic',
      sourceType: 'rss_clubic',
    });
  }
  async fetchFromKorben() {
    return this.fetchFromRSS({
      url: 'https://korben.info/feed',
      sourceName: 'Korben',
      sourceType: 'rss_korben',
    });
  }
  async fetchFromJournalDuGeek() {
    return this.fetchFromRSS({
      url: 'https://www.journaldugeek.com/feed/',
      sourceName: 'Journal du Geek',
      sourceType: 'rss_journaldugeek',
    });
  }
  async fetchFromHackerNews() {
    return this.fetchFromRSS({
      url: 'https://news.ycombinator.com/rss',
      sourceName: 'Hacker News',
      sourceType: 'rss_hackernews',
    });
  }

  // ── SOURCES — Avis ─────────────────────────────────────────────────────────
  async fetchFromAllocine() {
    return this.fetchFromRSS({
      url: 'https://www.allocine.fr/rss/cine/',
      urlAlt: 'https://www.allocine.fr/rss/news.xml',
      sourceName: 'AlloCiné',
      sourceType: 'rss_allocine',
    });
  }
  async fetchFromJeuxVideo() {
    return this.fetchFromRSS({
      url: 'https://www.jeuxvideo.com/rss/rss.xml',
      sourceName: 'Jeuxvideo.com',
      sourceType: 'rss_jeuxvideo',
    });
  }

  // ── SOURCES — Culture ──────────────────────────────────────────────────────
  async fetchFromSlate() {
    return this.fetchFromRSS({
      url: 'https://www.slate.fr/rss.xml',
      urlAlt: 'https://feeds.feedburner.com/slate-fr',
      sourceName: 'Slate.fr',
      sourceType: 'rss_slate',
    });
  }
  async fetchFromLesInrocks() {
    return this.fetchFromRSS({
      url: 'https://www.lesinrocks.com/feed/',
      sourceName: 'Les Inrocks',
      sourceType: 'rss_lesinrocks',
    });
  }

  // ── SOURCES — Sport ────────────────────────────────────────────────────────
  async fetchFromLEquipe() {
    return this.fetchFromRSS({
      url: 'https://www.lequipe.fr/rss/actu_rss_Multisports.xml',
      urlAlt: 'https://www.lequipe.fr/rss/actu_rss_Football.xml',
      sourceName: "L'Équipe",
      sourceType: 'rss_lequipe',
    });
  }
  async fetchFromRMCSport() {
    return this.fetchFromRSS({
      url: 'https://rmcsport.bfmtv.com/rss/football/',
      urlAlt: 'https://rmcsport.bfmtv.com/rss/',
      sourceName: 'RMC Sport',
      sourceType: 'rss_rmcsport',
    });
  }
  async fetchFromEurosport() {
    return this.fetchFromRSS({
      url: 'https://www.eurosport.fr/rss/all.xml',
      urlAlt: 'https://www.eurosport.com/rss.xml',
      sourceName: 'Eurosport',
      sourceType: 'rss_eurosport',
    });
  }

  // ── SOURCES — Science ──────────────────────────────────────────────────────
  async fetchFromFuturaSciences() {
    return this.fetchFromRSS({
      url: 'https://www.futura-sciences.com/rss/actualites.xml',
      sourceName: 'Futura Sciences',
      sourceType: 'rss_futurasciences',
    });
  }

  // ── SOURCES — Tutoriels (DIY, How-to) ───────────────────────────────────────
  async fetchFromWikiHow() {
    // WikiHow uses special Puppeteer extraction for step-by-step tutorials
    return this.fetchFromRSS({
      url: 'https://www.wikihow.com/feed.rss',
      sourceName: 'WikiHow',
      sourceType: 'rss_wikihow',
    });
  }

  async fetchFromInstructables() {
    return this.fetchFromRSS({
      url: 'https://www.instructables.com/howto/rss/',
      sourceName: 'Instructables',
      sourceType: 'rss_instructables',
    });
  }

  // ── SOURCES — Place Immobilier ─────────────────────────────────────────────
  async fetchFromSeLoger() {
    return this.fetchFromRSS({
      url: 'https://www.seloger.com/rss/annonces.xml',
      urlAlt: 'https://www.seloger.com/rss/location.xml',
      sourceName: 'SeLoger',
      sourceType: 'rss_seloger',
    });
  }

  async fetchFromPAP() {
    return this.fetchFromRSS({
      url: 'https://www.pap.fr/rss/annonces-immobilier',
      urlAlt: 'https://www.pap.fr/rss',
      sourceName: 'PAP',
      sourceType: 'rss_pap',
    });
  }

  async fetchFromLefigaroImmo() {
    return this.fetchFromRSS({
      url: 'https://immobilier.lefigaro.fr/rss',
      urlAlt: 'https://www.lefigaro.fr/rss/figaro_immo.xml',
      sourceName: 'Le Figaro Immobilier',
      sourceType: 'rss_lefigaro_immo',
    });
  }

  // ── SOURCES — Existantes ───────────────────────────────────────────────────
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

  // ── TRIGGER ALL ────────────────────────────────────────────────────────────
  async triggerAll() {
    const results = await Promise.allSettled([
      this.fetchFromNewsAPI(),
      this.fetchFromLeMonde(),
      this.fetchFromTechCrunch(),
      this.fetchFromBBC(),
      this.fetchFromFrance24(),
      // Pulse FR
      this.fetchFromFranceInfo(),
      this.fetchFromBFMTV(),
      this.fetchFromLCI(),
      this.fetchFromOuestFrance(),
      this.fetchFromRFI(),
      // Pulse Monde (Reuters et AP News désactivés)
      this.fetchFromCourrierInternational(),
      this.fetchFromEuronews(),
      this.fetchFromDW(),
      this.fetchFromAlJazeera(),
      // Savoir
      this.fetchFromTheVerge(),
      this.fetchFromArsTechnica(),
      this.fetchFrom01net(),
      this.fetchFromNumerama(),
      this.fetchFromClubic(),
      this.fetchFromKorben(),
      this.fetchFromJournalDuGeek(),
      this.fetchFromHackerNews(),
      // Avis
      this.fetchFromAllocine(),
      this.fetchFromJeuxVideo(),
      // Culture
      this.fetchFromSlate(),
      this.fetchFromLesInrocks(),
      // Sport (L'Équipe désactivé)
      this.fetchFromRMCSport(),
      this.fetchFromEurosport(),
      // Science
      this.fetchFromFuturaSciences(),
      // Tutoriels
      this.fetchFromWikiHow(),
      this.fetchFromInstructables(),
      // Forum
      this.fetchFromRedditFrance(),
    ]);

    const ok = results.filter((r) => r.status === 'fulfilled').length;
    const err = results.filter((r) => r.status === 'rejected').length;
    this.logger.log(`Crawl terminé — ${ok} OK, ${err} erreurs`);
  }

  // ── NEWSAPI ────────────────────────────────────────────────────────────────
  async fetchFromNewsAPI(): Promise<number> {
    let inserted = 0;
    try {
      const { data } = await axios.get(
        `https://newsapi.org/v2/top-headlines?language=fr&pageSize=20&apiKey=${process.env.NEWSAPI_KEY}`,
        { timeout: 15000 },
      );
      if (data.status !== 'ok') {
        if (
          ['apiKeyInvalid', 'apiKeyMissing'].includes(data.code) ||
          data.status === 'error'
        ) {
          this.logger.error('NewsAPI 401 — vérifie NEWSAPI_KEY dans .env');
        } else {
          this.logger.error(`NewsAPI: ${data.message}`);
        }
        return 0;
      }
      for (const item of data.articles) {
        if (!item.title || item.title === '[Removed]' || !item.url) continue;
        await this.delay(500);
        const scraped = await this.scrapePage(item.url);
        const finalContent =
          scraped.content ??
          (item.content ? this.textToHTML(item.content) : null) ??
          (item.description
            ? `<p style="line-height:1.7;margin-bottom:1em;">${item.description}</p>`
            : null) ??
          `<p style="line-height:1.7;color:#666;">Contenu complet disponible sur la source originale. <a href="${item.url}" target="_blank" rel="noopener" style="color:#facc15;">Lire l'article →</a></p>`;
        await this.delay(300);
        const coverImage =
          scraped.image ??
          (await this.extractBestImage(
            item,
            item.url,
            item.source?.name ?? 'NewsAPI',
          ));
        const saved = await this.insertArticle({
          title: item.title.trim(),
          excerpt: scraped.excerpt ?? item.description?.slice(0, 300) ?? '',
          content: finalContent,
          coverImage,
          sourceUrl: item.url,
          sourceName: item.source?.name ?? 'NewsAPI',
          sourceType: 'newsapi',
          publishedAt: this.parseFeedDate(item.publishedAt),
        });
        if (saved) {
          inserted++;
          this.socketGateway.emitNewArticle(saved);
        }
      }
      this.logger.log(`NewsAPI: ${inserted} nouveaux articles`);
    } catch (err: any) {
      this.logger.error(
        err.response?.status === 401
          ? 'NewsAPI 401 — vérifie NEWSAPI_KEY dans .env'
          : `NewsAPI: ${err.message}`,
      );
    }
    return inserted;
  }

  // ── REDDIT FRANCE (JSON API) ───────────────────────────────────────────────
  async fetchFromRedditFrance(): Promise<number> {
    let inserted = 0;
    try {
      const { data } = await axios.get(
        'https://www.reddit.com/r/france/hot.json?limit=25',
        {
          timeout: 15000,
          headers: {
            'User-Agent': 'AGORA-Bot/1.0 (aggregator)',
            Accept: 'application/json',
          },
        },
      );

      for (const { data: post } of data?.data?.children ?? []) {
        if (!post.title || post.is_video || post.stickied || post.score < 10)
          continue;

        const content =
          post.selftext?.length > 50
            ? `<p>${post.selftext.replace(/\n\n/g, '</p><p>')}</p>`
            : `<p>Discussion Reddit — voir le fil original pour les commentaires.</p>`;

        const coverImage = post.thumbnail?.startsWith('http')
          ? post.thumbnail
          : (post.preview?.images?.[0]?.source?.url?.replace(/&amp;/g, '&') ??
            null);

        const saved = await this.insertArticle({
          title: post.title.trim(),
          excerpt: post.selftext?.slice(0, 300) ?? '',
          content,
          coverImage,
          sourceUrl: `https://www.reddit.com${post.permalink}`,
          sourceName: 'Reddit France',
          sourceType: 'rss_redditfrance',
          publishedAt:
            typeof post.created_utc === 'number'
              ? new Date(post.created_utc * 1000)
              : null,
        });
        if (saved) {
          inserted++;
          this.socketGateway.emitNewArticle(saved);
        }
      }
      this.logger.log(`Reddit France: ${inserted} nouveaux posts`);
    } catch (err: any) {
      this.logger.error(`Reddit France: ${err.message}`);
    }
    return inserted;
  }

  // ── FETCH RSS GÉNÉRIQUE ────────────────────────────────────────────────────
  private readonly TUTORIAL_SOURCES = ['WikiHow', 'Instructables', 'iFixit'];

  private async fetchFromRSS(cfg: RSSConfig): Promise<number> {
    let inserted = 0;
    const parser = new Parser({
      headers: { 'User-Agent': 'Mozilla/5.0 AGORA-Bot/1.0' },
      timeout: 15000,
    });
    const isTutorialSource = this.TUTORIAL_SOURCES.includes(cfg.sourceName);

    try {
      let feed: any;
      try {
        feed = await this.withRetry(
          () => parser.parseURL(cfg.url),
          cfg.sourceName,
          3,
          1000,
        );
      } catch (e: any) {
        if (
          cfg.urlAlt &&
          (e.message.includes('403') || e.message.includes('404'))
        ) {
          this.logger.warn(`${cfg.sourceName}: URL alt utilisée`);
          feed = await this.withRetry(
            () => parser.parseURL(cfg.urlAlt!),
            `${cfg.sourceName} (alt)`,
            2,
            1000,
          );
        } else throw e;
      }

      for (const item of feed.items ?? []) {
        if (!item.title) continue;

        let scraped: PageData = { content: null, image: null, excerpt: null };
        if (item.link) {
          await this.delay(500);
          // Use specialized Puppeteer extraction for tutorials to get step-by-step content
          if (isTutorialSource) {
            const puppeteerResult =
              await this.puppeteerScraperService.scrapeWithPuppeteer(item.link);
            scraped = {
              content: puppeteerResult.content || null,
              image: puppeteerResult.image || null,
              excerpt: puppeteerResult.excerpt || null,
            };
          } else {
            scraped = await this.scrapePage(item.link);
          }
        }

        const sourceLink = item.url ?? item.link ?? null;
        const finalContent =
          scraped.content ??
          (item['content:encoded']?.length > 200
            ? this.textToHTML(item['content:encoded'])
            : null) ??
          (item.content?.length > 200 ? this.textToHTML(item.content) : null) ??
          (item.description
            ? `<p style="line-height:1.7;margin-bottom:1em;">${item.description}</p>`
            : null) ??
          (item.contentSnippet
            ? `<p style="line-height:1.7;margin-bottom:1em;">${item.contentSnippet}</p>`
            : null) ??
          `<p style="line-height:1.7;color:#666;">Contenu complet disponible sur la source originale. ${sourceLink ? `<a href="${sourceLink}" target="_blank" rel="noopener" style="color:#facc15;">Lire l'article →</a>` : ''}</p>`;

        await this.delay(300);
        const coverImage =
          scraped.image ??
          (await this.extractBestImage(
            item,
            item.link ?? null,
            cfg.sourceName,
          ));

        const saved = await this.insertArticle({
          title: item.title.trim(),
          excerpt: scraped.excerpt ?? item.contentSnippet?.slice(0, 300) ?? '',
          content: finalContent,
          coverImage,
          sourceUrl: item.link ?? null,
          sourceName: cfg.sourceName,
          sourceType: cfg.sourceType,
          publishedAt: this.parseFeedDate(
            item.isoDate ?? item.pubDate ?? item.published ?? item.updated,
          ),
        });

        if (saved) {
          inserted++;
          this.socketGateway.emitNewArticle(saved);
        } else {
          this.logger.debug(
            `${cfg.sourceName}: article rejeté: ${item.title?.slice(0, 50)}`,
          );
        }
      }
      this.logger.log(`${cfg.sourceName}: ${inserted} nouveaux articles`);
    } catch (err: any) {
      this.logger.error(`${cfg.sourceName}: ${err.message}`);
    }
    return inserted;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // SCRAPING — Niveau 1 : JSON-LD
  // ═══════════════════════════════════════════════════════════════════════════
  private async scrapeViaJsonLd(html: string): Promise<PageData | null> {
    try {
      const jsonLdBlocks =
        html.match(
          /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
        ) ?? [];

      for (const block of jsonLdBlocks) {
        try {
          const json = JSON.parse(
            block
              .replace(/<script[^>]+>/i, '')
              .replace(/<\/script>/i, '')
              .trim(),
          );
          const items = Array.isArray(json['@graph']) ? json['@graph'] : [json];

          for (const item of items) {
            const type = item['@type'] ?? '';
            const isArticle = [
              'NewsArticle',
              'Article',
              'BlogPosting',
              'ReportageNewsArticle',
              'AnalysisNewsArticle',
            ].includes(type);
            if (!isArticle) continue;

            const articleBody = item.articleBody ?? item.text ?? null;
            const image =
              item.image?.url ??
              item.image?.[0]?.url ??
              (typeof item.image === 'string' ? item.image : null) ??
              item.thumbnailUrl ??
              null;
            const excerpt = item.description ?? item.abstract ?? null;

            if (articleBody && articleBody.length > 200) {
              return {
                content: this.textToHTML(articleBody),
                image: image?.startsWith('http') ? image : null,
                excerpt: excerpt?.slice(0, 300) ?? null,
              };
            }
          }
        } catch {
          continue;
        }
      }
      return null;
    } catch {
      return null;
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // SCRAPING — Niveau 3 : Puppeteer
  // ═══════════════════════════════════════════════════════════════════════════
  private async getBrowser(): Promise<Browser> {
    if (!this.browser) {
      this.browser = await puppeteer.launch({
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-gpu',
          '--no-first-run',
          '--no-zygote',
        ],
      });
    }
    return this.browser;
  }

  private async scrapeViaPuppeteer(url: string): Promise<PageData | null> {
    const task = async (): Promise<PageData | null> => {
      let page: any = null;
      try {
        const browser = await this.getBrowser();
        page = await browser.newPage();
        await this.delay(300 + Math.random() * 1000);

        await page.setRequestInterception(true);
        page.on('request', (req: any) => {
          const type = req.resourceType();
          if (['media', 'font', 'websocket', 'manifest'].includes(type))
            return req.abort();
          if (
            ['googletag', 'doubleclick', 'analytics', 'tracker'].some((s) =>
              req.url().includes(s),
            )
          )
            return req.abort();
          req.continue();
        });

        await page.setUserAgent(BROWSER_HEADERS['User-Agent']);
        await page.setExtraHTTPHeaders({ 'Accept-Language': 'fr-FR,fr;q=0.9' });
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });

        try {
          await page.waitForSelector(
            'article, [itemprop="articleBody"], [class*="article-body"], main',
            { timeout: 5000 },
          );
        } catch {
          /* continue */
        }

        const html = await page.content();
        if (PAYWALL_PATTERNS.some((p) => p.test(html))) {
          this.logger.debug(`🚫 Paywall detected: ${url.slice(0, 60)}`);
          return null;
        }

        const jsonLd = await this.scrapeViaJsonLd(html);
        if (jsonLd?.content && jsonLd.content.length > 400) return jsonLd;

        const htmlWithVideos = this.extractVideoEmbed(html);
        const $ = cheerio.load(htmlWithVideos);

        const image =
          $('meta[property="og:image"]').attr('content') ??
          $('meta[name="twitter:image"]').attr('content') ??
          null;
        const excerpt =
          $('meta[property="og:description"]').attr('content') ??
          $('meta[name="description"]').attr('content') ??
          null;

        // IMPORTANT: On supprime les iframes APRÈS avoir traité les vidéos
        // car extractVideoEmbed() a besoin des iframes originaux
        $(
          'script, style, noscript, nav, header, footer, aside, form, button, [class*="cookie"], [class*="pub"], [class*="ad-"], [class*="social"], [class*="share"], [class*="newsletter"], [class*="related"], [class*="widget"], [class*="sidebar"], [class*="paywall"], [class*="subscribe"], [class*="comment"], [class*="tags"], [class*="breadcrumb"]',
        ).remove();

        let contentEl: cheerio.Cheerio | null = null;
        for (const sel of [
          '[itemprop="articleBody"]',
          'article',
          '[class*="article-body"]',
          '[class*="article__body"]',
          '[class*="story-body"]',
          '[class*="post-content"]',
          '[class*="post__content"]',
          '[class*="entry-content"]',
          'main',
        ]) {
          const el = $(sel);
          if (el.length && el.text().trim().length > 400) {
            contentEl = el;
            break;
          }
        }

        const blocks: string[] = [];
        const seenImages = new Set<string>();
        if (contentEl) {
          contentEl
            .find('h1,h2,h3,h4,p,li,blockquote,figure,img,picture')
            .each((_: number, el: cheerio.Element) => {
              const tag = ('tagName' in el ? el.tagName : '').toLowerCase();
              const text = $(el).text().replace(/\s+/g, ' ').trim();
              if (NOISE_TEXT_PATTERNS.some((p) => p.test(text))) return;

              const pushImage = (element: any, caption?: string) => {
                const src = this.pickImageUrl($(element), url);
                if (!src || seenImages.has(src)) return;
                const alt =
                  $(element).find('img').attr('alt') ?? $(element).attr('alt');
                const cap = caption?.trim();
                if (this.isJunkImage(src, alt, cap)) return;
                seenImages.add(src);
                blocks.push(
                  `<figure><img src="${src}" alt="${this.escapeAttr(alt)}" loading="lazy"/>` +
                    (cap ? `<figcaption>${cap}</figcaption>` : '') +
                    `</figure>`,
                );
              };

              if (tag === 'img' || tag === 'picture') {
                pushImage(el);
              } else if (tag === 'figure') {
                pushImage(el, $(el).find('figcaption').text());
              } else if (['h1', 'h2'].includes(tag)) {
                if (text.length > 3) blocks.push(`<h2>${text}</h2>`);
              } else if (['h3', 'h4'].includes(tag)) {
                if (text.length > 3) blocks.push(`<h3>${text}</h3>`);
              } else if (tag === 'blockquote') {
                if (text.length > 20)
                  blocks.push(
                    `<blockquote>${this.inlineContent($(el))}</blockquote>`,
                  );
              } else if (tag === 'p') {
                $(el)
                  .find('img,picture')
                  .each((_: any, child: any) => pushImage(child));
                if (text.length > 30)
                  blocks.push(`<p>${this.inlineContent($(el))}</p>`);
              } else if (tag === 'li') {
                if (text.length > 10)
                  blocks.push(`<li>${this.inlineContent($(el))}</li>`);
              }
            });
        }

        if (blocks.length >= 2) {
          return {
            content: blocks.join(''),
            image: image?.startsWith('http') ? image : null,
            excerpt: excerpt?.slice(0, 300) ?? null,
          };
        }
        return null;
      } catch (err: any) {
        this.logger.warn(
          `Puppeteer failed (${url.slice(0, 60)}): ${err.message}`,
        );
        return null;
      } finally {
        if (page) await page.close();
      }
    };

    return new Promise((resolve) => {
      this.puppeteerQueue = this.puppeteerQueue
        .then(() => task())
        .then(resolve)
        .catch(() => resolve(null));
    });
  }

  /**
   * Certains sites déclarent un `og:image` relatif (« /static/browse/… »). Stockée telle
   * quelle, la valeur pointerait vers AGORA et produirait un 404 sur chaque carte. On la
   * résout donc contre l'URL de la page ; sans base exploitable, elle est écartée.
   */
  private absoluteImageUrl(
    image: string | null | undefined,
    pageUrl: string,
  ): string | null {
    const raw = image?.trim();
    if (!raw) return null;
    if (/^https?:\/\//i.test(raw)) return raw;
    try {
      const resolved = new URL(raw, pageUrl);
      return /^https?:$/.test(resolved.protocol) ? resolved.href : null;
    } catch {
      return null;
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // SCRAPING — Orchestrateur principal (Axios + Cheerio + cache Redis)
  // ═══════════════════════════════════════════════════════════════════════════
  private async scrapePage(url: string): Promise<PageData> {
    const empty: PageData = { content: null, image: null, excerpt: null };
    const cacheKey = `scrape:${Buffer.from(url).toString('base64')}`;

    // Lecture cache Redis
    try {
      const redis = await this.getRedis();
      if (redis) {
        const cached = await redis.get(cacheKey);
        if (cached) {
          this.logger.debug(`✓ Cache hit: ${url.slice(0, 50)}`);
          return JSON.parse(cached) as PageData;
        }
      }
    } catch {
      /* continue sans cache */
    }

    try {
      const { data: html } = (await this.withRetry(
        () =>
          axios.get<string>(url, {
            timeout: 10000,
            headers: BROWSER_HEADERS,
            maxRedirects: 5,
          }),
        `scrapePage(${url.slice(0, 40)})`,
        2,
        800,
      )) as { data: string };

      // Essai JSON-LD en premier (plus léger)
      const jsonLd = await this.scrapeViaJsonLd(html);
      if (jsonLd?.content && jsonLd.content.length > 400) {
        await this.cacheResult(cacheKey, jsonLd);
        return jsonLd;
      }

      const htmlWithVideos = this.extractVideoEmbed(html);
      const $ = cheerio.load(htmlWithVideos);

      const coverImage = this.absoluteImageUrl(
        $('meta[property="og:image"]').attr('content') ??
          $('meta[name="twitter:image"]').attr('content') ??
          $('meta[property="og:image:secure_url"]').attr('content') ??
          null,
        url,
      );

      const excerpt =
        $('meta[property="og:description"]').attr('content') ??
        $('meta[name="description"]').attr('content') ??
        null;

      // Sélection du nœud racine le plus riche
      let $root: any = $('body');
      for (const selector of ARTICLE_SELECTORS) {
        try {
          const found = $(selector);
          if (found.length === 0) continue;
          let bestEl = found.first();
          let bestLen = 0;
          found.each((_, el) => {
            const len = $(el).text().length;
            if (len > bestLen) {
              bestLen = len;
              bestEl = $(el) as any;
            }
          });
          if (bestLen > 500) {
            $root = bestEl;
            break;
          }
        } catch {
          continue;
        }
      }

      // Suppression du bruit
      NOISE_SELECTORS.forEach((sel) => {
        try {
          $root.find(sel).remove();
        } catch {}
      });

      $root
        .find('h2, h3, h4, [class*="title"], [class*="heading"]')
        .each((_: any, el: any) => {
          const text = $(el).text().trim();
          if (!NOISE_HEADING_PATTERNS.some((p) => p.test(text))) return;
          let parent = $(el).parent();
          let depth = 0;
          while (depth < 4 && parent.length && !(parent as any).is('body')) {
            const parentHtml = parent.html() ?? '';
            const imgCount = (parentHtml.match(/<img/gi) ?? []).length;
            const linkCount = (parentHtml.match(/<a /gi) ?? []).length;
            const parentNode = parent.get(0);
            if (imgCount >= 2 || linkCount >= 3) {
              if (
                parentNode &&
                typeof parentNode === 'object' &&
                'tagName' in parentNode
              )
                parent.remove();
              break;
            }
            if (!parentNode || !('tagName' in parentNode)) break;
            parent = parent.parent();
            depth++;
          }
        });

      $root.find('ul, ol, div').each((_: any, el: any) => {
        const children = $(el).children();
        if (children.length < 3) return;
        let cardCount = 0;
        children.each((_: any, child: any) => {
          if (
            $(child).find('img').length > 0 &&
            $(child).find('a').length > 0 &&
            $(child).text().replace(/\s+/g, ' ').trim().length < 200
          )
            cardCount++;
        });
        if (cardCount >= 3) $(el).remove();
      });

      // Extraction du contenu
      const blocks: string[] = [];
      const seenImageUrls = new Set<string>();

      const processNode = (el: any) => {
        const tag = el.tagName?.toLowerCase();
        if (!tag) return;

        const text = $(el).text().replace(/\s+/g, ' ').trim();
        if (NOISE_TEXT_PATTERNS.some((p) => p.test(text))) return;

        const pushImage = (element: any, caption?: string) => {
          const src = this.pickImageUrl($(element), url);
          if (!src || seenImageUrls.has(src)) return;
          const alt =
            $(element).find('img').attr('alt') ?? $(element).attr('alt');
          const cap = caption?.trim();
          if (this.isJunkImage(src, alt, cap)) return;
          seenImageUrls.add(src);
          blocks.push(
            `<figure><img src="${src}" alt="${this.escapeAttr(alt)}" loading="lazy"/>` +
              (cap
                ? `<figcaption>${this.decodeHTMLEntities(cap)}</figcaption>`
                : '') +
              `</figure>`,
          );
        };

        switch (tag) {
          case 'img':
          case 'picture': {
            pushImage(el);
            break;
          }
          case 'figure': {
            pushImage(el, $(el).find('figcaption').text());
            break;
          }
          case 'h1':
          case 'h2':
            if (text.length > 3 && text.length < 200)
              blocks.push(`<h2>${this.decodeHTMLEntities(text)}</h2>`);
            break;
          case 'h3':
          case 'h4':
            if (text.length > 3 && text.length < 200)
              blocks.push(`<h3>${this.decodeHTMLEntities(text)}</h3>`);
            break;
          case 'blockquote':
            if (text.length > 20)
              blocks.push(
                `<blockquote>${this.inlineContent($(el))}</blockquote>`,
              );
            break;
          case 'p':
            // Les images placées DANS un paragraphe étaient auparavant
            // aplaties en texte : on les extrait avant le texte.
            $(el)
              .find('img,picture')
              .each((_: any, child: any) => pushImage(child));
            if (text.length > 30)
              blocks.push(`<p>${this.inlineContent($(el))}</p>`);
            break;
          case 'li':
            if (text.length > 10)
              blocks.push(`<li>${this.inlineContent($(el))}</li>`);
            break;
          case 'div':
          case 'section':
          case 'main':
          case 'article':
            $(el)
              .children()
              .each((_: any, child: any) => processNode(child));
            break;
        }
      };

      $root.children().each((_: any, el: any) => processNode(el));

      let content = this.truncateHTML(
        this.removeEmptyTags(blocks.join('')),
        15000,
      );

      // Suppression de la cover image en doublon
      if (coverImage && content) {
        const coverPath = (() => {
          try {
            return new URL(coverImage).pathname;
          } catch {
            return null;
          }
        })();
        content = content
          .replace(/<figure[^>]*>[\s\S]*?<\/figure>/gi, (m) =>
            (coverPath && m.includes(coverPath)) || m.includes(coverImage)
              ? ''
              : m,
          )
          .replace(
            /<img[^>]+src=["']([^"']+)["'][^>]*\/?>(?![\s\S]*<\/figure>)/gi,
            (m, src) =>
              src === coverImage || (coverPath && src.includes(coverPath))
                ? ''
                : m,
          );
      }

      content = this.fixLinks(content, url);

      if (content && content.length > 400) {
        this.logger.debug(`✓ scrapePage Axios OK: ${url.slice(0, 50)}`);
        const result: PageData = {
          content,
          image: coverImage,
          excerpt: excerpt?.slice(0, 300) ?? null,
        };
        await this.cacheResult(cacheKey, result);
        return result;
      }
    } catch (err: any) {
      this.logger.debug(`scrapePage Axios Error: ${err.message}`);
    }
    return empty;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // INSERT ARTICLE
  // ═══════════════════════════════════════════════════════════════════════════
  private async insertArticle(data: {
    title: string;
    excerpt: string;
    content: string;
    coverImage: string | null;
    sourceUrl: string | null;
    sourceName: string;
    sourceType: string;
    publishedAt?: Date | null;
  }) {
    /**
     * Insère un article crawlé en base.
     * - Validation stricte des entrées
     * - Mapping zone/category externalisé vers ZoneMapperService
     * - Classification intelligente par contenu (AVIS sans keywords → ACTUALITES)
     * - Déduplication stricte/floue
     * - Métriques et gestion d'erreur centralisée
     */
    try {
      logMetric('articlesCrawled', 1);
      if (!validateArticleInput(data)) {
        handleCrawlerError(
          this.logger,
          'Validation article échouée',
          'insertArticle',
        );
        logMetric('errorCount', 1);
        return null;
      }
      const zoneMap = ZONE_MAP[data.sourceType];
      if (!zoneMap) {
        handleCrawlerError(
          this.logger,
          'sourceType inconnu: ' + data.sourceType,
          'insertArticle',
        );
        logMetric('errorCount', 1);
        return null;
      }
      // Use ZoneMapperService for intelligent category classification
      // This applies content-based filtering: AVIS source without AVIS keywords → ACTUALITES
      const mappedCategory = this.zoneMapperService.getCategory(
        data.sourceName,
        data.title,
        data.sourceUrl ?? undefined,
      );
      const { zone } = zoneMap;

      // Validate the category from ZoneMapperService
      if (!this.zoneMapperService.isValidCategory(mappedCategory)) {
        handleCrawlerError(
          this.logger,
          'Catégorie invalide: ' + mappedCategory,
          'insertArticle',
        );
        logMetric('errorCount', 1);
        return null;
      }

      // Catégorie fine attendue par les sous-routes du front (tech, monde,
      // technique, produits…) — les catégories macro (ACTUALITES…) ne
      // correspondaient à aucune sous-route (audit du 2026-12-12).
      const category =
        this.zoneMapperService.classifyFine(zone, data.title) ??
        mappedCategory.toLowerCase();

      if (zone === 'forum') {
        handleCrawlerError(
          this.logger,
          `zone '${zone}' interdite au crawler`,
          'insertArticle',
        );
        logMetric('errorCount', 1);
        return null;
      }
      // Déduplication exacte — sourceUrl
      if (data.sourceUrl) {
        const dup = await db
          .select({ id: articles.id })
          .from(articles)
          .where(eq(articles.sourceUrl, data.sourceUrl))
          .limit(1);
        if (dup.length) {
          logMetric('duplicateCount', 1);
          this.logger.debug(
            `insertArticle: doublon sourceUrl (${data.sourceName})`,
          );
          return null;
        }
      }
      // Déduplication exacte — titre
      const dup2 = await db
        .select({ id: articles.id })
        .from(articles)
        .where(eq(articles.title, data.title))
        .limit(1);
      if (dup2.length) {
        logMetric('duplicateCount', 1);
        this.logger.debug(`insertArticle: doublon titre (${data.sourceName})`);
        return null;
      }
      // Déduplication floue — titres similaires dans les 48 dernières heures
      try {
        const since = new Date(Date.now() - 48 * 60 * 60 * 1000);
        const recentTitles = await db
          .select({ id: articles.id, title: articles.title })
          .from(articles)
          .where(gte(articles.createdAt, since))
          .limit(200);
        for (const existing of recentTitles) {
          if (this.areTitlesSimilar(data.title, existing.title)) {
            logMetric('duplicateCount', 1);
            this.logger.debug(
              `insertArticle: doublon flou — "${data.title.slice(0, 40)}" ≈ "${existing.title.slice(0, 40)}" (${data.sourceName})`,
            );
            return null;
          }
        }
      } catch (err) {
        handleCrawlerError(this.logger, err, 'insertArticle/dedup floue');
      }
      // Score de pertinence
      const relevanceScore = this.computeRelevanceScore({
        content: data.content,
        excerpt: data.excerpt,
        coverImage: data.coverImage,
        title: data.title,
      });
      if (relevanceScore < 5) {
        this.logger.debug(
          `insertArticle: score trop faible (${relevanceScore}/100) — "${data.title.slice(0, 40)}" (${data.sourceName})`,
        );
        return null;
      }
      this.logger.debug(
        `insertArticle: score ${relevanceScore}/100 — "${data.title.slice(0, 40)}"`,
      );

      // Médias résolus puis HTML assaini : sans cela, 407 `onerror` et des
      // centaines d'attributs `style` d'éditeur entraient tels quels en base.
      const resolvedContent = this.resolveMediaSources(
        data.content,
        data.sourceUrl,
      );
      const sanitized = this.contentValidatorService.validate(resolvedContent);
      if (!sanitized.isValid || !sanitized.content) {
        this.logger.debug(
          `insertArticle: contenu non assainissable — "${data.title.slice(0, 40)}" (${data.sourceName})`,
        );
        return null;
      }
      const content = sanitized.content;

      // Plancher de longueur, indépendant du score : une couverture distante
      // rapporte 20 points, ce qui laissait passer des chapôs de flux.
      const wordCount = content
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .split(' ')
        .filter(Boolean).length;
      if (wordCount < MIN_ARTICLE_WORDS) {
        this.logger.debug(
          `insertArticle: trop court (${wordCount} mots < ${MIN_ARTICLE_WORDS}) — "${data.title.slice(0, 40)}" (${data.sourceName})`,
        );
        return null;
      }

      const slug = `${this.slugify(data.title)}-${Date.now()}`;
      const favicon = this.getFavicon(data.sourceName);
      const hasVideo = !!content.match(
        /<iframe|<video|youtube\.com\/embed|dailymotion\.com\/embed|vimeo\.com\/video/,
      );

      // Enrichir le contenu avec yt-dlp si des vidéos sont détectées
      let enrichedContent = content;
      let enrichedCoverImage = data.coverImage;

      if (hasVideo) {
        try {
          enrichedContent = await this.enrichVideoContent(content);
          // Utiliser le thumbnail de la première vidéo comme cover image si pas d'image
          if (!data.coverImage) {
            enrichedCoverImage = await this.extractVideoThumbnail(content);
          }
        } catch (error) {
          this.logger.warn(
            `Erreur lors de l'enrichissement vidéo: ${error.message}`,
          );
        }
      }

      const [article] = await db
        .insert(articles)
        .values({
          title: data.title,
          slug,
          content: enrichedContent || '<p>Contenu non disponible.</p>',
          excerpt: data.excerpt || '',
          zone: zone as 'pulse' | 'savoir' | 'avis' | 'forum' | 'place',
          category,
          status: 'published',
          coverImage: enrichedCoverImage,
          hasVideo,
          readTime: this.readTime(content),
          authorId: null,
          isExternal: true,
          sourceName: data.sourceName,
          sourceUrl: data.sourceUrl,
          sourceType: data.sourceType,
          sourceFavicon: favicon,
          publishedAt: data.publishedAt ?? new Date(),
          createdAt: new Date(),
        })
        .returning();

      this.logger.log(
        `💾 "${article.title.slice(0, 50)}" — ${data.sourceName} (${zone})`,
      );
      return article;
    } catch (err: any) {
      this.logger.error(
        `insertArticle: ${err.message} — titre: ${data.title?.slice(0, 40)}`,
      );
      return null;
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // SCORE DE PERTINENCE
  // ═══════════════════════════════════════════════════════════════════════════
  private computeRelevanceScore(data: {
    content: string;
    excerpt: string;
    coverImage: string | null;
    title: string;
  }): number {
    let score = 0;
    const wordCount = data.content
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .split(' ')
      .filter(Boolean).length;

    if (wordCount >= 500) score += 40;
    else if (wordCount >= 200) score += 25;
    else if (wordCount >= 100) score += 15;
    else if (wordCount >= 50) score += 5;

    if (data.coverImage?.startsWith('http')) score += 20;

    const imgCount = (data.content.match(/<img/gi) ?? []).length;
    if (imgCount >= 3) score += 15;
    else if (imgCount >= 1) score += 8;

    const headings = (data.content.match(/<h[23]/gi) ?? []).length;
    if (headings >= 2) score += 10;
    else if (headings >= 1) score += 5;

    if (data.excerpt.length >= 80) score += 10;
    else if (data.excerpt.length >= 30) score += 5;

    if (data.title.length >= 20 && data.title.length <= 150) score += 5;

    return Math.min(100, score);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // DÉDUPLICATION FLOUE
  // ═══════════════════════════════════════════════════════════════════════════
  private normalizeTitleForDedup(title: string): string {
    const STOP_WORDS = new Set([
      'le',
      'la',
      'les',
      'un',
      'une',
      'des',
      'du',
      'de',
      'en',
      'et',
      'ou',
      'est',
      'sont',
      'dans',
      'sur',
      'par',
      'pour',
      'avec',
      'sans',
      'plus',
      'au',
      'aux',
      'ce',
      'se',
      'sa',
      'son',
      'ses',
      'mon',
      'ma',
      'mes',
      'ton',
      'ta',
      'tes',
      'il',
      'elle',
      'ils',
      'elles',
      'je',
      'tu',
      'nous',
      'vous',
      'qui',
      'que',
      'quoi',
      'dont',
      'où',
      'comment',
      'quand',
      'car',
      'mais',
      'donc',
      'or',
      'ni',
      'comme',
      'si',
      'lors',
      'depuis',
      'après',
      'avant',
      'entre',
      'the',
      'a',
      'an',
      'of',
      'in',
      'on',
      'at',
      'to',
      'for',
      'and',
      'or',
      'but',
      'is',
      'are',
      'was',
      'were',
      'be',
      'been',
      'has',
      'have',
      'had',
      'will',
      'would',
      'could',
      'should',
      'may',
      'might',
      'its',
      'this',
      'that',
    ]);
    return title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .split(' ')
      .filter((w) => w.length > 2 && !STOP_WORDS.has(w))
      .join(' ');
  }

  private areTitlesSimilar(titleA: string, titleB: string): boolean {
    const normA = this.normalizeTitleForDedup(titleA);
    const normB = this.normalizeTitleForDedup(titleB);
    if (!normA || !normB) return false;
    if (normA === normB) return true;
    const wordsA = new Set(normA.split(' '));
    const wordsB = new Set(normB.split(' '));
    const intersection = [...wordsA].filter((w) => wordsB.has(w)).length;
    const union = new Set([...wordsA, ...wordsB]).size;
    return intersection / union >= 0.7;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // RETRY AVEC BACKOFF EXPONENTIEL
  // ═══════════════════════════════════════════════════════════════════════════
  private async withRetry<T>(
    fn: () => Promise<T>,
    label: string,
    maxRetries = 3,
    baseDelayMs = 1000,
  ): Promise<T> {
    let lastError: any;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (err: any) {
        lastError = err;
        const status = err.response?.status ?? 0;
        if (NO_RETRY_HTTP_CODES.includes(status)) {
          this.logger.debug(`${label}: abandon (${status})`);
          throw err;
        }
        if (attempt === maxRetries) break;
        const delay = baseDelayMs * Math.pow(2, attempt) + Math.random() * 500;
        this.logger.debug(
          `${label}: retry ${attempt + 1}/${maxRetries} dans ${Math.round(delay)}ms (${err.message})`,
        );
        await this.delay(delay);
      }
    }
    throw lastError;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // EXTRACTION DE LA MEILLEURE IMAGE
  // ═══════════════════════════════════════════════════════════════════════════
  private async extractBestImage(
    item: any,
    sourceUrl?: string | null,
    sourceName?: string,
  ): Promise<string | null> {
    // Priorité 1 : champs RSS media
    const rssImage =
      item['media:content']?.['$']?.url ??
      item['media:content']?.[0]?.['$']?.url ??
      item['media:thumbnail']?.['$']?.url ??
      item.enclosure?.url ??
      null;
    if (rssImage && typeof rssImage === 'string' && rssImage.startsWith('http'))
      return rssImage;

    // Priorité 2 : première img dans content:encoded
    const contentImg =
      item['content:encoded']?.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1] ??
      null;
    if (
      contentImg &&
      typeof contentImg === 'string' &&
      contentImg.startsWith('http')
    )
      return contentImg;

    // Priorité 3 : og:image / twitter:image via scrape léger
    if (sourceUrl) {
      try {
        const { data: html } = await axios.get(sourceUrl, {
          timeout: 8000,
          headers: { 'User-Agent': 'Mozilla/5.0 AGORA-Bot/1.0' },
        });
        const ogImage =
          html.match(
            /<meta[^>]*property="og:image"[^>]*content="([^"]+)"/i,
          )?.[1] ?? null;
        if (ogImage?.startsWith('http')) return ogImage;
        const twitterImage =
          html.match(
            /<meta[^>]*name="twitter:image"[^>]*content="([^"]+)"/i,
          )?.[1] ?? null;
        if (twitterImage?.startsWith('http')) return twitterImage;
      } catch {
        /* continue */
      }
    }

    // Priorité 4 : image par défaut
    return DEFAULT_IMAGE_MAP[sourceName ?? ''] ?? '/og/og-default.svg';
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // DÉTECTION VIDÉO
  // ═══════════════════════════════════════════════════════════════════════════
  private getYoutubeThumbnail(videoId: string): string {
    return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
  }

  private async detectVideos(
    html: string,
    pageUrl: string,
  ): Promise<VideoData[]> {
    const videos: VideoData[] = [];
    let position = 0;
    let match: RegExpExecArray | null;

    // YouTube iframes
    const ytIframe =
      /<iframe[^>]+src=["']https?:\/\/(?:www\.)?youtube(?:-nocookie)?\.com\/embed\/([a-zA-Z0-9_-]{11})[^"']*["'][^>]*>(?:<\/iframe>)?/gi;
    while ((match = ytIframe.exec(html)) !== null) {
      const videoUrl = `https://www.youtube.com/watch?v=${match[1]}`;
      const enhancedData = await this.ytdlpService.enhanceVideoData(videoUrl, {
        type: 'youtube',
        embedUrl: `https://www.youtube.com/embed/${match[1]}?rel=0&modestbranding=1`,
        originalUrl: videoUrl,
        thumbnail: this.getYoutubeThumbnail(match[1]),
        title: null,
        duration: null,
        position: position,
      });

      videos.push(enhancedData);
      position++;
    }

    // YouTube liens texte
    const ytLink =
      /https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/gi;
    while ((match = ytLink.exec(html)) !== null) {
      if (!videos.some((v) => v.originalUrl.includes(match![1]))) {
        const videoUrl = match[0];
        const enhancedData = await this.ytdlpService.enhanceVideoData(
          videoUrl,
          {
            type: 'youtube',
            embedUrl: `https://www.youtube.com/embed/${match[1]}?rel=0&modestbranding=1`,
            originalUrl: videoUrl,
            thumbnail: this.getYoutubeThumbnail(match[1]),
            title: null,
            duration: null,
            position: position,
          },
        );

        videos.push(enhancedData);
        position++;
      }
    }

    // Dailymotion iframes
    const dmIframe =
      /<iframe[^>]+src=["']https?:\/\/(?:www\.)?dailymotion\.com\/embed\/video\/([a-zA-Z0-9]+)[^"']*["'][^>]*>/gi;
    while ((match = dmIframe.exec(html)) !== null) {
      const videoUrl = `https://www.dailymotion.com/video/${match[1]}`;
      const enhancedData = await this.ytdlpService.enhanceVideoData(videoUrl, {
        type: 'dailymotion',
        embedUrl: `https://www.dailymotion.com/embed/video/${match[1]}?autoplay=0`,
        originalUrl: videoUrl,
        thumbnail: `https://www.dailymotion.com/thumbnail/video/${match[1]}`,
        title: null,
        duration: null,
        position: position,
      });

      videos.push(enhancedData);
      position++;
    }

    // Dailymotion liens texte
    const dmLink =
      /https?:\/\/(?:www\.)?dailymotion\.com\/video\/([a-zA-Z0-9]+)/gi;
    while ((match = dmLink.exec(html)) !== null) {
      if (!videos.some((v) => v.originalUrl.includes(match![1]))) {
        const videoUrl = match[0];
        const enhancedData = await this.ytdlpService.enhanceVideoData(
          videoUrl,
          {
            type: 'dailymotion',
            embedUrl: `https://www.dailymotion.com/embed/video/${match[1]}?autoplay=0`,
            originalUrl: videoUrl,
            thumbnail: `https://www.dailymotion.com/thumbnail/video/${match[1]}`,
            title: null,
            duration: null,
            position: position,
          },
        );

        videos.push(enhancedData);
        position++;
      }
    }

    // Vimeo iframes (pas yt-dlp pour Vimeo, on garde le comportement par défaut)
    const vimeoIframe =
      /<iframe[^>]+src=["']https?:\/\/(?:player\.)?vimeo\.com\/(?:video\/)?(\d+)[^"']*["'][^>]*>/gi;
    while ((match = vimeoIframe.exec(html)) !== null) {
      videos.push({
        type: 'vimeo',
        embedUrl: `https://player.vimeo.com/video/${match[1]}?byline=0&portrait=0`,
        originalUrl: `https://vimeo.com/${match[1]}`,
        thumbnail: null,
        title: null,
        duration: null,
        position: position++,
      });
    }

    // Twitter/X blockquotes
    const twitterVideo =
      /<blockquote[^>]+class=["']twitter-tweet["'][^>]*>[\s\S]*?href=["'](https?:\/\/(?:twitter|x)\.com\/[^"'\/]+\/status\/(\d+)[^"']*)["'][\s\S]*?<\/blockquote>/gi;
    while ((match = twitterVideo.exec(html)) !== null) {
      videos.push({
        type: 'twitter',
        embedUrl: `https://platform.twitter.com/embed/Tweet.html?id=${match[2]}`,
        originalUrl: match[1],
        thumbnail: null,
        title: null,
        duration: null,
        position: position++,
      });
    }

    // Facebook video
    const fbVideo =
      /<iframe[^>]+src=["']https?:\/\/www\.facebook\.com\/plugins\/video\.php\?([^"']+)["'][^>]*>/gi;
    while ((match = fbVideo.exec(html)) !== null) {
      const params = match[1];
      let videoUrl = '';
      try {
        videoUrl = new URLSearchParams(params).get('href') ?? '';
      } catch {}
      videos.push({
        type: 'facebook',
        embedUrl: `https://www.facebook.com/plugins/video.php?${params}&show_text=false`,
        originalUrl: videoUrl,
        thumbnail: null,
        title: null,
        duration: null,
        position: position++,
      });
    }

    // Twitch clips
    const twitchClip =
      /<iframe[^>]+src=["']https?:\/\/clips\.twitch\.tv\/embed\?clip=([a-zA-Z0-9_-]+)[^"']*["'][^>]*>/gi;
    while ((match = twitchClip.exec(html)) !== null) {
      videos.push({
        type: 'twitch',
        embedUrl: `https://clips.twitch.tv/embed?clip=${match[1]}&parent=localhost`,
        originalUrl: `https://clips.twitch.tv/${match[1]}`,
        thumbnail: null,
        title: null,
        duration: null,
        position: position++,
      });
    }

    // Vidéos natives <video>
    const nativeVideo =
      /<video[^>]*>[\s\S]*?<source[^>]+src=["']([^"']+\.(?:mp4|webm|ogg|ogv))["'][^>]*>[\s\S]*?<\/video>/gi;
    while ((match = nativeVideo.exec(html)) !== null) {
      const src = match[1];
      const absoluteSrc = src.startsWith('http')
        ? src
        : (() => {
            try {
              return new URL(src, pageUrl).href;
            } catch {
              return null;
            }
          })();
      if (absoluteSrc)
        videos.push({
          type: 'native',
          embedUrl: absoluteSrc,
          originalUrl: absoluteSrc,
          thumbnail: null,
          title: null,
          duration: null,
          position: position++,
        });
    }

    // Liens directs MP4
    const mp4Link = /href=["'](https?:\/\/[^"']+\.mp4[^"']*)["']/gi;
    while ((match = mp4Link.exec(html)) !== null) {
      if (!videos.some((v) => v.embedUrl === match![1])) {
        videos.push({
          type: 'native',
          embedUrl: match[1],
          originalUrl: match[1],
          thumbnail: null,
          title: null,
          duration: null,
          position: position++,
        });
      }
    }

    // HLS / M3U8
    const hlsLink = /["'](https?:\/\/[^"']+\.m3u8[^"']*)["']/gi;
    while ((match = hlsLink.exec(html)) !== null) {
      videos.push({
        type: 'hls',
        embedUrl: match[1],
        originalUrl: match[1],
        thumbnail: null,
        title: 'Stream en direct',
        duration: null,
        position: position++,
      });
    }

    // Lecteurs propriétaires
    const proprietaryIframe =
      /<iframe[^>]+src=["'](https?:\/\/[^"']*(?:tf1info\.fr|lci\.fr|francetvinfo\.fr|bfmtv\.com|france24\.com)[^"']*)["'][^>]*>/gi;
    while ((match = proprietaryIframe.exec(html)) !== null) {
      videos.push({
        type: 'proprietary',
        embedUrl: match[1],
        originalUrl: match[1],
        thumbnail: null,
        title: null,
        duration: null,
        position: position++,
      });
    }

    // Fallback og:video
    if (videos.length === 0) {
      const ogVideo =
        html.match(
          /<meta[^>]*property=["']og:video["'][^>]*content=["']([^"']+)["']/i,
        )?.[1] ?? null;
      const ogVideoType =
        html.match(
          /<meta[^>]*property=["']og:video:type["'][^>]*content=["']([^"']+)["']/i,
        )?.[1] ?? null;
      const ogVideoThumb =
        html.match(
          /<meta[^>]*property=["']og:video:thumbnail["'][^>]*content=["']([^"']+)["']/i,
        )?.[1] ?? null;

      if (ogVideo) {
        const ytId = ogVideo.match(
          /(?:v=|embed\/|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
        )?.[1];
        const dmId = ogVideo.match(/video\/([a-zA-Z0-9]+)/)?.[1];
        if (ogVideo.includes('youtube') && ytId) {
          videos.push({
            type: 'youtube',
            embedUrl: `https://www.youtube.com/embed/${ytId}?rel=0`,
            originalUrl: ogVideo,
            thumbnail: this.getYoutubeThumbnail(ytId),
            title: null,
            duration: null,
            position: 0,
          });
        } else if (ogVideo.includes('dailymotion') && dmId) {
          videos.push({
            type: 'dailymotion',
            embedUrl: `https://www.dailymotion.com/embed/video/${dmId}`,
            originalUrl: ogVideo,
            thumbnail: ogVideoThumb,
            title: null,
            duration: null,
            position: 0,
          });
        } else if (ogVideoType?.includes('mp4') || ogVideo.endsWith('.mp4')) {
          videos.push({
            type: 'native',
            embedUrl: ogVideo,
            originalUrl: ogVideo,
            thumbnail: ogVideoThumb,
            title: null,
            duration: null,
            position: 0,
          });
        }
      }
    }

    return videos;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // ENRICHISSEMENT VIDÉO AVEC YT-DLP
  // ═══════════════════════════════════════════════════════════════════════════
  private async enrichVideoContent(content: string): Promise<string> {
    let enrichedContent = content;

    // Extraire toutes les URLs vidéo du contenu
    const videoUrls = this.extractVideoUrls(content);

    // Enrichir chaque vidéo avec yt-dlp
    for (const videoUrl of videoUrls) {
      try {
        const { platform, id } = this.ytdlpService.parseVideoUrl(videoUrl);
        if (platform !== 'unknown' && id) {
          const metadata = await this.ytdlpService.getVideoMetadata(videoUrl);
          if (metadata) {
            // Remplacer l'iframe par une version enrichie
            enrichedContent = this.enhanceVideoIframe(
              enrichedContent,
              videoUrl,
              metadata,
            );
          }
        }
      } catch (error) {
        this.logger.warn(
          `Erreur lors de l'enrichissement de ${videoUrl}: ${error.message}`,
        );
      }
    }

    return enrichedContent;
  }

  private extractVideoUrls(content: string): string[] {
    const urls: string[] = [];

    // YouTube iframes et liens
    const ytMatches =
      content.match(
        /https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/g,
      ) || [];
    urls.push(...ytMatches);

    // Dailymotion iframes et liens
    const dmMatches =
      content.match(
        /https?:\/\/(?:www\.)?dailymotion\.com\/(?:video\/|embed\/video\/)([a-zA-Z0-9]+)/g,
      ) || [];
    urls.push(...dmMatches);

    return [...new Set(urls)]; // Dédupliquer
  }

  private enhanceVideoIframe(
    content: string,
    videoUrl: string,
    metadata: any,
  ): string {
    const { platform, id } = this.ytdlpService.parseVideoUrl(videoUrl);

    if (platform === 'youtube') {
      // Remplacer l'iframe YouTube par une version enrichie avec metadata
      const enhancedIframe = `<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;margin:1.5em 0;border-radius:8px;background:#000;">
        <div style="position:absolute;top:0;left:0;width:100%;height:100%;background:url('${metadata.thumbnail}') center/cover no-repeat;">
          <div style="position:absolute;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.3);display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:2em;">
            <h3 style="color:white;margin:0 0 0.5em 0;font-size:1.2em;">${metadata.title || 'Vidéo YouTube'}</h3>
            ${metadata.duration ? `<p style="color:#ccc;margin:0;font-size:0.9em;">Durée: ${Math.floor(metadata.duration / 60)}:${(metadata.duration % 60).toString().padStart(2, '0')}</p>` : ''}
            ${metadata.uploader ? `<p style="color:#aaa;margin:0.5em 0 0 0;font-size:0.8em;">${metadata.uploader}</p>` : ''}
            <div style="margin-top:1em;">
              <iframe src="https://www.youtube.com/embed/${id}?rel=0&modestbranding=1&autoplay=0" 
                style="position:absolute;top:0;left:0;width:100%;height:100%;border:none;border-radius:8px;" 
                allowfullscreen loading="lazy" title="${metadata.title || 'Vidéo YouTube'}">
              </iframe>
            </div>
          </div>
        </div>
      </div>`;

      return content.replace(
        new RegExp(
          `<iframe[^>]*src=["'][^"']*youtube[^"']*["'][^>]*>.*?</iframe>`,
          'gs',
        ),
        enhancedIframe,
      );
    }

    if (platform === 'dailymotion') {
      // Similar pour Dailymotion
      const enhancedIframe = `<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;margin:1.5em 0;border-radius:8px;background:#000;">
        <div style="position:absolute;top:0;left:0;width:100%;height:100%;background:url('${metadata.thumbnail}') center/cover no-repeat;">
          <div style="position:absolute;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.3);display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:2em;">
            <h3 style="color:white;margin:0 0 0.5em 0;font-size:1.2em;">${metadata.title || 'Vidéo Dailymotion'}</h3>
            ${metadata.duration ? `<p style="color:#ccc;margin:0;font-size:0.9em;">Durée: ${Math.floor(metadata.duration / 60)}:${(metadata.duration % 60).toString().padStart(2, '0')}</p>` : ''}
            <div style="margin-top:1em;">
              <iframe src="https://www.dailymotion.com/embed/video/${id}?autoplay=0" 
                style="position:absolute;top:0;left:0;width:100%;height:100%;border:none;border-radius:8px;" 
                allowfullscreen loading="lazy" title="${metadata.title || 'Vidéo Dailymotion'}">
              </iframe>
            </div>
          </div>
        </div>
      </div>`;

      return content.replace(
        new RegExp(
          `<iframe[^>]*src=["'][^"']*dailymotion[^"']*["'][^>]*>.*?</iframe>`,
          'gs',
        ),
        enhancedIframe,
      );
    }

    return content;
  }

  private async extractVideoThumbnail(content: string): Promise<string | null> {
    const videoUrls = this.extractVideoUrls(content);

    for (const videoUrl of videoUrls) {
      try {
        const { platform, id } = this.ytdlpService.parseVideoUrl(videoUrl);
        if (platform !== 'unknown' && id) {
          const metadata = await this.ytdlpService.getVideoMetadata(videoUrl);
          if (metadata?.thumbnail) {
            return metadata.thumbnail;
          }
        }
      } catch (error) {
        // Continuer avec la vidéo suivante si erreur
      }
    }

    return null;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDU VIDÉO
  // ═══════════════════════════════════════════════════════════════════════════
  private renderVideo(video: VideoData): string {
    const wrapper = (inner: string, label: string) =>
      `<div style="margin:2em 0;background:#0a0a0a;border:1px solid #1a1a1a;border-radius:12px;overflow:hidden;">
        <div style="padding:8px 14px;background:#111;border-bottom:1px solid #1a1a1a;display:flex;align-items:center;gap:8px;font-size:12px;color:#6b7280;font-family:DM Sans,sans-serif;">
          🎬 <span>${label}</span>
        </div>
        ${inner}
      </div>`;

    const responsiveIframe = (src: string, title: string) =>
      `<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;">
        <iframe src="${src}" title="${title}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:none;"
          allowfullscreen allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture" loading="lazy"></iframe>
      </div>`;

    const linkButton = (
      href: string,
      bg: string,
      color: string,
      icon: string,
      label: string,
    ) =>
      `<div style="padding:1.5em;text-align:center;">
        <a href="${href}" target="_blank" rel="noopener noreferrer"
          style="display:inline-flex;align-items:center;gap:8px;background:${bg};color:${color};padding:10px 20px;border-radius:8px;text-decoration:none;font-size:14px;font-weight:700;">
          ${icon} ${label}
        </a>
      </div>`;

    switch (video.type) {
      case 'youtube': {
        const idMatch =
          video.embedUrl.match(/embed\/([a-zA-Z0-9_-]{11})/) ??
          video.originalUrl.match(/(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
        const videoId = idMatch?.[1] ?? '';
        const thumb =
          video.thumbnail ??
          (videoId ? this.getYoutubeThumbnail(videoId) : null);
        const inner = thumb
          ? `<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;cursor:pointer;"
               onclick="this.innerHTML='<iframe src=\\'${video.embedUrl}&autoplay=1\\' style=\\'position:absolute;top:0;left:0;width:100%;height:100%;border:none;\\' allowfullscreen allow=\\'autoplay\\'></iframe>';">
              <img src="${thumb}" alt="Miniature YouTube" style="position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;" loading="lazy"
                onerror="if(this.src.includes('maxresdefault'))this.src=this.src.replace('maxresdefault','hqdefault');else if(this.src.includes('hqdefault'))this.src=this.src.replace('hqdefault','mqdefault');else this.style.display='none';"/>
              <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:68px;height:48px;background:rgba(255,0,0,0.9);border-radius:12px;display:flex;align-items:center;justify-content:center;">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z"/></svg>
              </div>
            </div>`
          : responsiveIframe(video.embedUrl, 'Vidéo YouTube');
        return wrapper(inner, 'YouTube');
      }
      case 'dailymotion':
        return wrapper(
          responsiveIframe(video.embedUrl, 'Vidéo Dailymotion'),
          'Dailymotion',
        );
      case 'vimeo':
        return wrapper(
          responsiveIframe(video.embedUrl, 'Vidéo Vimeo'),
          'Vimeo',
        );
      case 'facebook':
        return wrapper(
          responsiveIframe(video.embedUrl, 'Vidéo Facebook'),
          'Facebook',
        );
      case 'native':
        return wrapper(
          `<video controls preload="metadata" style="width:100%;display:block;max-height:500px;background:#000;"${video.thumbnail ? ` poster="${video.thumbnail}"` : ''}>
            <source src="${video.embedUrl}" />
            <p style="padding:1em;color:#6b7280;">Votre navigateur ne supporte pas la lecture vidéo.
              <a href="${video.originalUrl}" target="_blank" style="color:#facc15;">Télécharger la vidéo</a>
            </p>
          </video>`,
          'Vidéo',
        );
      case 'hls':
        return wrapper(
          `<div style="padding:1.5em;text-align:center;">
            <div style="font-size:2em;margin-bottom:.5em;">📡</div>
            <p style="color:#9ca3af;font-size:14px;margin-bottom:1em;">Stream en direct disponible</p>
            <a href="${video.originalUrl}" target="_blank" rel="noopener noreferrer"
              style="display:inline-flex;align-items:center;gap:8px;background:#ef4444;color:white;padding:10px 20px;border-radius:8px;text-decoration:none;font-size:14px;font-weight:600;">
              ● Regarder le direct
            </a>
          </div>`,
          'Stream en direct',
        );
      case 'twitter': {
        const icon =
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>';
        return wrapper(
          linkButton(
            video.originalUrl,
            '#1da1f2',
            'white',
            icon,
            'Voir sur X (Twitter)',
          ),
          'X (Twitter)',
        );
      }
      case 'twitch':
        return wrapper(
          linkButton(
            video.originalUrl,
            '#9147ff',
            'white',
            '',
            'Voir sur Twitch',
          ),
          'Twitch',
        );
      default:
        return wrapper(
          linkButton(
            video.originalUrl,
            '#facc15',
            '#030305',
            '🎬',
            'Voir la vidéo →',
          ),
          'Vidéo externe',
        );
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TRANSFORMATION EMBEDS VIDÉO (HTML brut → iframes propres)
  // ═══════════════════════════════════════════════════════════════════════════
  private extractVideoEmbed(html: string): string {
    let result = html;

    // YouTube
    result = result.replace(
      /<iframe[^>]+src=["']https?:\/\/(?:www\.)?youtube(?:-nocookie)?\.com\/embed\/([a-zA-Z0-9_-]+)[^"']*["'][^>]*><\/iframe>/gi,
      (_, id) =>
        `<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;margin:1.5em 0;border-radius:8px;"><iframe src="https://www.youtube.com/embed/${id}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:none;border-radius:8px;" allowfullscreen loading="lazy" title="Vidéo YouTube"></iframe></div>`,
    );

    // Dailymotion
    result = result.replace(
      /<iframe[^>]+src=["']https?:\/\/(?:www\.)?dailymotion\.com\/embed\/video\/([a-zA-Z0-9]+)[^"']*["'][^>]*><\/iframe>/gi,
      (_, id) =>
        `<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;margin:1.5em 0;border-radius:8px;"><iframe src="https://www.dailymotion.com/embed/video/${id}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:none;border-radius:8px;" allowfullscreen loading="lazy" title="Vidéo Dailymotion"></iframe></div>`,
    );

    // Vidéos natives <video>
    result = result.replace(
      /<video[^>]*>\s*<source[^>]+src=["']([^"']+)["'][^>]*>\s*<\/video>/gi,
      (_, src) =>
        !src.startsWith('http')
          ? ''
          : `<div style="margin:1.5em 0;"><video controls style="max-width:100%;border-radius:8px;" preload="metadata"><source src="${src}" />Votre navigateur ne supporte pas la lecture vidéo.</video></div>`,
    );

    // Tweets Twitter/X → cards
    result = result.replace(
      /<blockquote[^>]+class="twitter-tweet"[^>]*>([\s\S]*?)<\/blockquote>/gi,
      (match) => {
        const tweetUrl = match.match(
          /href=["'](https?:\/\/(?:twitter|x)\.com\/[^"']+)["']/i,
        )?.[1];
        const tweetText = match
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();

        if (!tweetUrl) {
          return `<blockquote style="border-left:3px solid #1da1f2;padding:.8em 1.2em;margin:1.5em 0;background:#0a0a0a;border-radius:0 8px 8px 0;font-style:italic;color:#9ca3af;">${tweetText}</blockquote>`;
        }

        return `<div style="margin:1.5em 0;padding:1em 1.2em;background:#0a0a0a;border:1px solid #1a1a1a;border-left:3px solid #1da1f2;border-radius:8px;">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:.6em;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="#1da1f2"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            <span style="color:#6b7280;font-size:12px;">Post X (Twitter)</span>
          </div>
          <p style="color:#d1d5db;font-size:14px;line-height:1.6;margin:0 0 .8em;">${tweetText.slice(0, 280)}</p>
          <a href="${tweetUrl}" target="_blank" rel="noopener" style="color:#1da1f2;font-size:12px;text-decoration:none;">Voir le post original →</a>
        </div>`;
      },
    );

    return result;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // UTILITAIRES HTML
  // ═══════════════════════════════════════════════════════════════════════════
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
    let paragraphLines: string[] = [];

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) {
        if (paragraphLines.length > 0) {
          html.push(`<p>${paragraphLines.join(' ')}</p>`);
          paragraphLines = [];
        }
        if (currentList.length > 0) {
          html.push(
            `<ul>${currentList.map((li) => `<li>${li}</li>`).join('')}</ul>`,
          );
          currentList = [];
        }
        continue;
      }
      const bulletMatch = trimmed.match(/^[-•*]\s+(.+)$/);
      const numberedMatch = trimmed.match(/^\d+[\.\)]\s+(.+)$/);
      if (bulletMatch || numberedMatch) {
        if (paragraphLines.length > 0) {
          html.push(`<p>${paragraphLines.join(' ')}</p>`);
          paragraphLines = [];
        }
        currentList.push((bulletMatch ?? numberedMatch)![1]);
        continue;
      }
      if (currentList.length > 0) {
        html.push(
          `<ul>${currentList.map((li) => `<li>${li}</li>`).join('')}</ul>`,
        );
        currentList = [];
      }

      const isHeading =
        (trimmed.length < 80 &&
          !trimmed.endsWith('.') &&
          trimmed === trimmed.toUpperCase() &&
          trimmed.length > 5) ||
        !!trimmed.match(
          /^(chapitre|partie|section|introduction|conclusion)[\s:]/i,
        ) ||
        !!trimmed.match(/^([\w\s]+?)\s*:\s*$/) ||
        (!!trimmed.match(/^[A-Z]/) &&
          !!trimmed.match(/[?!:—–-]$/) &&
          trimmed.length < 100);

      if (isHeading) {
        if (paragraphLines.length > 0) {
          html.push(`<p>${paragraphLines.join(' ')}</p>`);
          paragraphLines = [];
        }
        html.push(
          `<h3 style="margin-top:1em;margin-bottom:0.5em;"><strong>${trimmed.replace(/:\s*$/, '')}</strong></h3>`,
        );
        continue;
      }
      paragraphLines.push(trimmed);
    }
    if (paragraphLines.length > 0)
      html.push(`<p>${paragraphLines.join(' ')}</p>`);
    if (currentList.length > 0)
      html.push(
        `<ul>${currentList.map((li) => `<li>${li}</li>`).join('')}</ul>`,
      );

    return html
      .join('')
      .replace(/<p>/g, '<p style="line-height:1.6;margin-bottom:1em;">')
      .replace(/<ul>/g, '<ul style="margin:1em 0;padding-left:2em;">')
      .replace(/<li>/g, '<li style="margin-bottom:0.5em;">');
  }

  /**
   * HTML interne d'un bloc de texte, médias retirés (traités à part).
   * Conserve gras, italique et liens internes au paragraphe, qui étaient
   * auparavant aplatis par `.text()`.
   */
  private inlineContent($el: cheerio.Cheerio): string {
    return String($el.html() ?? '')
      .replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
      .replace(
        /<\/?(img|picture|source|video|iframe|figure|figcaption)\b[^>]*>/gi,
        '',
      )
      .trim();
  }

  private decodeHTMLEntities(text: string): string {
    return text
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&nbsp;/g, ' ')
      .replace(/&#8217;/g, "'")
      .replace(/&#8216;/g, "'")
      .replace(/&#8220;/g, '"')
      .replace(/&#8221;/g, '"')
      .replace(/&#8230;/g, '…')
      .replace(/&#8211;/g, '–')
      .replace(/&#8212;/g, '—')
      .replace(/&hellip;/g, '…')
      .replace(/&mdash;/g, '—')
      .replace(/&ndash;/g, '–')
      .replace(/&laquo;/g, '«')
      .replace(/&raquo;/g, '»')
      .replace(/&#\d+;/g, (m) => String.fromCharCode(parseInt(m.slice(2, -1))));
  }

  private truncateHTML(html: string, maxLength: number): string {
    if (html.length <= maxLength) return html;
    let truncated = html.slice(0, maxLength);
    const lastClose = truncated.lastIndexOf('</');
    const lastOpen = truncated.lastIndexOf('<');
    if (lastOpen > lastClose) truncated = truncated.slice(0, lastOpen);
    const lastParagraph = Math.max(
      truncated.lastIndexOf('</p>'),
      truncated.lastIndexOf('</li>'),
      truncated.lastIndexOf('</h2>'),
      truncated.lastIndexOf('</h3>'),
      truncated.lastIndexOf('</blockquote>'),
    );
    if (lastParagraph > maxLength * 0.7) {
      truncated = truncated.slice(
        0,
        lastParagraph + truncated.slice(lastParagraph).indexOf('>') + 1,
      );
    }
    return truncated;
  }

  private removeEmptyTags(html: string): string {
    let result = html;
    let previous = '';
    while (previous !== result) {
      previous = result;
      result = result
        .replace(/<p[^>]*>\s*<\/p>/gi, '')
        .replace(/<h[1-6][^>]*>\s*<\/h[1-6]>/gi, '')
        .replace(/<li[^>]*>\s*<\/li>/gi, '')
        .replace(/<ul[^>]*>\s*<\/ul>/gi, '')
        .replace(/<ol[^>]*>\s*<\/ol>/gi, '')
        .replace(/<blockquote[^>]*>\s*<\/blockquote>/gi, '')
        .replace(/<figure[^>]*>\s*<\/figure>/gi, '')
        .replace(/<div[^>]*>\s*<\/div>/gi, '')
        .replace(/\n{3,}/g, '\n\n');
    }
    return result.trim();
  }

  private fixLinks(html: string, sourceUrl: string): string {
    try {
      const base = new URL(sourceUrl);
      const baseDomain = `${base.protocol}//${base.hostname}`;
      return html.replace(/href=["']([^"']+)["']/gi, (_, href) => {
        if (href.startsWith('http'))
          return `href="${href}" target="_blank" rel="noopener noreferrer"`;
        if (href.startsWith('/'))
          return `href="${baseDomain}${href}" target="_blank" rel="noopener noreferrer"`;
        return `href="#" style="pointer-events:none;color:inherit;text-decoration:none;"`;
      });
    } catch {
      return html;
    }
  }

  // ── MÉDIAS : résolution d'URL et srcset ────────────────────────────────────

  /**
   * Résout une URL de média contre l'URL de la page.
   * Gère les chemins relatifs (`/img.jpg`), protocol-relative (`//cdn/img.jpg`)
   * et les entités encore encodées (`&amp;`). Renvoie null pour les schémas
   * non http(s) (`data:`, `javascript:`, `about:`) et pour les valeurs vides.
   */
  private absoluteUrl(
    raw: string | null | undefined,
    baseUrl: string,
  ): string | null {
    if (!raw) return null;
    const cleaned = this.decodeHTMLEntities(raw).trim();
    if (
      !cleaned ||
      cleaned.startsWith('data:') ||
      cleaned.startsWith('javascript:') ||
      cleaned.startsWith('about:') ||
      cleaned.startsWith('#')
    )
      return null;
    try {
      const resolved = new URL(cleaned, baseUrl);
      if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:')
        return null;
      return resolved.toString();
    } catch {
      return null;
    }
  }

  /**
   * Renvoie l'URL de la plus grande variante d'un attribut `srcset`
   * (descripteurs `800w` ou `2x`). Les data-URI sont ignorées.
   */
  private bestFromSrcset(srcset: string | null | undefined): string | null {
    if (!srcset) return null;
    let best: { url: string; score: number } | null = null;
    for (const candidate of srcset.split(',')) {
      const [rawUrl, ...descriptors] = candidate.trim().split(/\s+/);
      if (!rawUrl || rawUrl.startsWith('data:')) continue;
      let score = 0;
      for (const descriptor of descriptors) {
        const width = descriptor.match(/^(\d+(?:\.\d+)?)w$/);
        const density = descriptor.match(/^(\d+(?:\.\d+)?)x$/);
        if (width) score = Math.max(score, parseFloat(width[1]));
        else if (density)
          score = Math.max(score, parseFloat(density[1]) * 1000);
      }
      if (!best || score > best.score) best = { url: rawUrl, score };
    }
    return best?.url ?? null;
  }

  /**
   * Meilleure URL d'image exploitable pour un élément et ses enfants :
   * `src` puis variantes paresseuses, `srcset`, l'`<img>` interne (cas
   * `<picture>`) et enfin les `<source srcset>` du `<picture>`.
   */
  private pickImageUrl($el: cheerio.Cheerio, baseUrl: string): string | null {
    const isUsable = (url: string | null): url is string =>
      !!url && !PLACEHOLDER_PATTERNS.some((p) => p.test(url));

    const own = [
      $el.attr('src'),
      $el.attr('data-src'),
      $el.attr('data-lazy-src'),
      $el.attr('data-original'),
      $el.attr('data-url'),
      this.bestFromSrcset($el.attr('srcset')),
      this.bestFromSrcset($el.attr('data-srcset')),
    ];
    for (const candidate of own) {
      const url = this.absoluteUrl(candidate, baseUrl);
      if (isUsable(url)) return url;
    }

    const img = $el.find('img').first();
    if (img.length) {
      const nested = [
        img.attr('src'),
        img.attr('data-src'),
        img.attr('data-lazy-src'),
        img.attr('data-original'),
        this.bestFromSrcset(img.attr('srcset')),
        this.bestFromSrcset(img.attr('data-srcset')),
      ];
      for (const candidate of nested) {
        const url = this.absoluteUrl(candidate, baseUrl);
        if (isUsable(url)) return url;
      }
    }

    for (const node of $el.find('source').toArray()) {
      const attribs =
        (node as unknown as { attribs?: Record<string, string> }).attribs ?? {};
      const url = this.absoluteUrl(
        this.bestFromSrcset(attribs.srcset) ?? attribs.src,
        baseUrl,
      );
      if (isUsable(url)) return url;
    }
    return null;
  }

  /**
   * Vrai si l'image est une vignette de page et non un média d'article.
   * Les motifs d'URL sont sans ambiguïté (favicon, bandeau partenaire,
   * encart premium, logo PWA) ; le motif d'alt n'est appliqué qu'aux images
   * sans légende, pour ne pas retirer un logo légitime documenté par une
   * `figcaption`.
   */
  private isJunkImage(
    src: string,
    alt: string | undefined,
    caption?: string,
  ): boolean {
    if (JUNK_IMAGE_URL_PATTERNS.some((p) => p.test(src))) return true;
    if (caption) return false;
    const label = alt ?? '';
    return JUNK_IMAGE_ALT_PATTERNS.some((p) => p.test(label));
  }

  /**
   * Résout les `src`, `poster` et `srcset` encore relatifs dans un HTML
   * (contenu de flux renvoyé tel quel, JSON-LD, HTML reconstruit).
   * Les `href` sont traités par `fixLinks`, les autres attributs par le
   * sanitizer : ici on ne touche qu'aux médias.
   */
  private resolveMediaSources(html: string, sourceUrl: string | null): string {
    if (!sourceUrl) return html;
    let base: URL;
    try {
      base = new URL(sourceUrl);
    } catch {
      return html;
    }
    const baseHref = base.toString();
    return html.replace(
      /\b(src|poster|srcset)=(["'])([^"']*)\2/gi,
      (match, attribute: string, quote: string, value: string) => {
        if (attribute.toLowerCase() === 'srcset') {
          const resolved = value
            .split(',')
            .map((candidate) => {
              const [rawUrl, ...descriptors] = candidate.trim().split(/\s+/);
              const url = this.absoluteUrl(rawUrl, baseHref);
              return url ? [url, ...descriptors].join(' ') : candidate.trim();
            })
            .filter(Boolean)
            .join(', ');
          return resolved ? `${attribute}=${quote}${resolved}${quote}` : match;
        }
        const url = this.absoluteUrl(value, baseHref);
        return url ? `${attribute}=${quote}${url}${quote}` : match;
      },
    );
  }

  /** Échappe une valeur destinée à un attribut HTML. */
  private escapeAttr(value: string | null | undefined): string {
    return (value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // UTILITAIRES GÉNÉRAUX
  // ═══════════════════════════════════════════════════════════════════════════
  /**
   * Lit la date de publication d'un item de flux (`isoDate`, `pubDate`,
   * `dc:date`). Avant ce correctif, `publishedAt` valait `new Date()`, donc
   * l'heure de l'import : un article de la veille apparaissait « à l'instant ».
   */
  private parseFeedDate(raw: unknown): Date | null {
    if (typeof raw !== 'string' || !raw.trim()) return null;
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) return null;
    const now = Date.now();
    if (parsed.getTime() > now) return new Date(now);
    if (parsed.getUTCFullYear() < 1990) return null;
    return parsed;
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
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
    return (
      FAVICON_MAP[name] ??
      `https://www.google.com/s2/favicons?domain=${encodeURIComponent(name)}&sz=32`
    );
  }
}
