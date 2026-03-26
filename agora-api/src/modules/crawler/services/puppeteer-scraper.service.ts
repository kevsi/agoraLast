import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import * as puppeteer from 'puppeteer';
import { Browser } from 'puppeteer';
import axios from 'axios';
import * as cheerio from 'cheerio';

export interface ScrapeResult {
  content: string;
  image: string;
  excerpt: string;
  title: string;
  error?: string;
}

@Injectable()
export class PuppeteerScraperService implements OnModuleDestroy {
  private readonly logger = new Logger(PuppeteerScraperService.name);
  private browser: Browser | null = null;

  private readonly HEADERS = {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    Accept:
      'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
    'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.8,en-US;q=0.7',
    'Accept-Encoding': 'gzip, deflate, br',
    Connection: 'keep-alive',
    'Upgrade-Insecure-Requests': '1',
  };

  // Sélecteurs pour les tutoriels/étapes - incluant wikiHow spécifique
  private readonly TUTORIAL_STEP_SELECTORS = [
    '.step', // wikiHow et autres
    '.step_num', // wikiHow
    '.instruction',
    '.recipe-step',
    '.guide-step',
    '.step-content',
    '[class*="step-"]',
    'section[id^="step"]',
    '.tutorial-step',
    '.section.method', // wikiHow methods
    '.method', // wikiHow methods alternative
  ];

  // Sélecteurs à supprimer (bruit)
  private readonly NOISE_SELECTORS = [
    'script',
    'style',
    'iframe',
    'nav',
    'footer',
    'header',
    '.ads',
    '.advertisement',
    '.sponsored',
    '.social-share',
    '[class*="sidebar"]',
    '[class*="comment"]',
    '[id*="comment"]',
    '[class*="related"]',
    '[class*="recommend"]',
    '[class*="newsletter"]',
    // wikiHow specific noise
    '.sp_trending_box',
    '.side_item',
    '.related_wikihow',
    '[class*="trending"]',
    '[class*="featured"]',
    '.wh_ad',
    '.wh_ads',
    '.advertisement',
    '[class*="suggestion"]',
    '[class*="read_more"]',
    // General noise
    '.popup',
    '.modal',
    '.overlay',
    '.cookie-banner',
    '[class*="cookie"]',
    '[class*="banner"]',
    '.social-buttons',
    '.share-buttons',
    '.author-bio',
    '[class*="about_author"]',
    '[class*="bio"]',
    // Feedback blocks
    '[class*="was_this"]',
    '[class*="helpful"]',
    '[class*="feedback"]',
    '[id*="feedback"]',
  ];

  // Blocs de texte à éviter (contiennent du bruit)
  private readonly NOISE_TEXT_PATTERNS = [
    'À propos de ce wikiHow',
    'Cet article vous a-t-il été utile',
    'Articles tendances',
    'Sources',
    'Cet article a été rédigé par',
    'Dernière mise à jour',
  ];

  async onModuleDestroy() {
    if (this.browser) {
      await this.browser.close();
    }
  }

  /**
   * Get or create Puppeteer browser instance
   */
  private async getBrowser(): Promise<Browser> {
    if (!this.browser || !this.browser.connected) {
      this.browser = await puppeteer.launch({
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
        ],
      });
    }
    return this.browser;
  }

  /**
   * Scrape a URL using Puppeteer for dynamic content
   */
  async scrapeWithPuppeteer(url: string): Promise<ScrapeResult> {
    let page: puppeteer.Page | null = null;
    try {
      const browser = await this.getBrowser();
      page = await browser.newPage();

      // --- OPTIMISATION : Blocage des ressources lourdes ---
      await page.setRequestInterception(true);
      page.on('request', (req) => {
        const resourceType = req.resourceType();
        // Bloquer: images, medias (videos/audio), fonts, stylesheets (CSS)
        if (['image', 'media', 'font', 'stylesheet'].includes(resourceType)) {
          req.abort();
        } else {
          req.continue();
        }
      });

      await page.setExtraHTTPHeaders(this.HEADERS);
      // waitUntil: 'domcontentloaded' est plus rapide pour du texte
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });

      // Scroll automatique pour charger le contenu dynamique (étapes, images)
      await page.evaluate(async () => {
        await new Promise<void>((resolve) => {
          let totalHeight = 0;
          const distance = 100;
          const timer = setInterval(() => {
            const scrollHeight = document.body.scrollHeight;
            window.scrollBy(0, distance);
            totalHeight += distance;

            if (totalHeight >= scrollHeight - window.innerHeight) {
              clearInterval(timer);
              // Remonter un peu après le scroll
              window.scrollBy(0, -200);
              resolve();
            }
          }, 100);
          // Timeout de sécurité après 3 secondes
          setTimeout(() => {
            clearInterval(timer);
            resolve();
          }, 3000);
        });
      });

      // Passer les sélecteurs au evaluate
      const noiseSelectors = this.NOISE_SELECTORS.join(', ');
      const noisePatterns = this.NOISE_TEXT_PATTERNS;

      const result = await page.evaluate(
        (
          stepSelectors: string[],
          noiseSelectors: string,
          noisePatterns: string[],
        ) => {
          // 1. Nettoyage du DOM - Supprimer bruit (scripts, styles, nav, ads)
          const noiseElements = document.querySelectorAll(noiseSelectors);
          noiseElements.forEach((el) => el.remove());

          // 2. Extraction du titre
          const title =
            document.querySelector('h1')?.textContent?.trim() ??
            document.querySelector('h2')?.textContent?.trim() ??
            document.title ??
            '';

          // 3. Recherche spécifique pour les TUTORIALS/ÉTAPES
          let content = '';

          // Chercher des étapes structurées (wikiHow et autres)
          const steps = document.querySelectorAll(stepSelectors.join(', '));

          if (steps && steps.length > 0) {
            // Formater en HTML structuré avec les étapes
            steps.forEach((step, index) => {
              // Chercher l'image de l'étape - utiliser getAttribute qui fonctionne sur tout Element
              const getImgSrc = (sel: string): string => {
                const img = step.querySelector(sel);
                if (!img) return '';
                return (
                  img.getAttribute('src') ||
                  img.getAttribute('data-src') ||
                  img.getAttribute('data-lazy-src') ||
                  ''
                );
              };

              const stepImage =
                getImgSrc('.step_image img') ||
                getImgSrc('.step img') ||
                getImgSrc('img') ||
                '';

              // Numéro d'étape
              const stepNum =
                step.querySelector('.step_num')?.textContent?.trim() ||
                step
                  .querySelector('[class*="step_number"]')
                  ?.textContent?.trim() ||
                String(index + 1);

              // Titre de l'étape
              const stepTitle =
                step
                  .querySelector('h3, h4, .step-title, .step_header')
                  ?.textContent?.trim() || '';

              // Texte de l'étape - plusieurs sélecteurs possibles
              const stepText =
                step.querySelector('.step_text')?.textContent?.trim() ||
                step.querySelector('.instruction-text')?.textContent?.trim() ||
                step.querySelector('p')?.textContent?.trim() ||
                step.textContent?.trim() ||
                '';

              // Construire le HTML structuré
              content += `<h3>Étape ${stepNum}${stepTitle ? ': ' + stepTitle : ''}</h3>`;
              if (stepImage && stepImage.includes('http')) {
                content += `<img src="${stepImage}" alt="Étape ${stepNum}" style="max-width:100%;height:auto;margin:1em 0;" />`;
              }
              if (stepText) {
                content += `<p>${stepText}</p>`;
              }
            });
          } else {
            // Fallback: chercher des listes ordonnées <ol><li> pour les tutos moins structurés
            const orderedLists = document.querySelectorAll(
              'article ol, main ol, .content ol, .tutorial ol',
            );
            if (orderedLists && orderedLists.length > 0) {
              orderedLists.forEach((ol, olIndex) => {
                const listItems = ol.querySelectorAll('li');
                listItems.forEach((li, liIndex) => {
                  const liText = li.textContent?.trim();
                  const liImage = li.querySelector('img')?.src || '';
                  if (liText) {
                    content += `<h3>Étape ${olIndex * 100 + liIndex + 1}</h3>`;
                    if (liImage && liImage.includes('http')) {
                      content += `<img src="${liImage}" alt="Étape ${olIndex * 100 + liIndex + 1}" style="max-width:100%;height:auto;margin:1em 0;" />`;
                    }
                    content += `<p>${liText}</p>`;
                  }
                });
              });
            }

            // Si on a trouvé des étapes via orderedLists, ajouter la source
            if (content) {
              content += `<p style="font-size:0.8em;color:#666;margin-top:2em;">Source: <a href="${window.location.href}" target="_blank">${window.location.hostname}</a></p>`;
            }
          }

          // Si aucun contenu d'étapes n'a été trouvé
          if (!content) {
            // Fallback sur le contenu classique
            const article =
              document.querySelector('article') ||
              document.querySelector('main') ||
              document.body;
            content = article?.innerHTML ?? '';
          }

          // 4. Extraction image
          const image =
            document
              .querySelector('meta[property="og:image"]')
              ?.getAttribute('content') ??
            document
              .querySelector('meta[name="twitter:image"]')
              ?.getAttribute('content') ??
            document.querySelector('article img')?.getAttribute('src') ??
            '';

          // 5. Extraction excerpt/description
          const excerpt =
            document
              .querySelector('meta[name="description"]')
              ?.getAttribute('content') ??
            document
              .querySelector('meta[property="og:description"]')
              ?.getAttribute('content') ??
            '';

          return { title, content, image, excerpt };
        },
        this.TUTORIAL_STEP_SELECTORS,
        noiseSelectors,
        noisePatterns,
      );

      // Appliquer le typage correct avec ?? '' pour éviter null
      return {
        title: result.title ?? '',
        content: result.content ?? '',
        image: result.image ?? '',
        excerpt: result.excerpt ?? '',
      };
    } catch (error) {
      this.logger.error(`Puppeteer failed for ${url}: ${error}`);
      return {
        content: '',
        image: '',
        excerpt: '',
        title: '',
        error: String(error),
      };
    } finally {
      if (page) await page.close();
    }
  }

  /**
   * Scrape a URL using Cheerio (faster, for static content)
   */
  async scrapeWithCheerio(url: string): Promise<ScrapeResult> {
    try {
      const response = await axios.get(url, {
        headers: this.HEADERS,
        timeout: 15000,
      });

      const $ = cheerio.load(response.data);

      // Typage corrigé avec ?? '' pour garantir string
      const title =
        $('h1').first().text().trim() ?? $('title').text().trim() ?? '';

      const content =
        $('article').first().html() ??
        $('main').first().html() ??
        $('body').html() ??
        '';

      const image =
        $('meta[property="og:image"]').attr('content') ??
        $('meta[name="twitter:image"]').attr('content') ??
        '';

      const excerpt =
        $('meta[property="og:description"]').attr('content') ??
        $('meta[name="description"]').attr('content') ??
        '';

      return { title, content, image, excerpt };
    } catch (error) {
      this.logger.error(`Cheerio scrape failed for ${url}: ${error}`);
      return {
        content: '',
        image: '',
        excerpt: '',
        title: '',
        error: String(error),
      };
    }
  }

  /**
   * Smart scrape - try Cheerio first, fall back to Puppeteer
   */
  async scrape(url: string, usePuppeteer = false): Promise<ScrapeResult> {
    if (usePuppeteer) {
      return this.scrapeWithPuppeteer(url);
    }
    return this.scrapeWithCheerio(url);
  }
}
