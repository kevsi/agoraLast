import { Injectable, Logger } from '@nestjs/common';
import Parser from 'rss-parser';

export interface ParsedFeedItem {
  title: string;
  link: string;
  pubDate: string;
  content?: string;
  contentSnippet?: string;
  isoDate?: string;
}

export interface ParsedFeed {
  title: string;
  items: ParsedFeedItem[];
}

@Injectable()
export class RssParserService {
  private readonly logger = new Logger(RssParserService.name);
  private parser: Parser;

  constructor() {
    this.parser = new Parser({
      timeout: 10000,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });
  }

  /**
   * Parse an RSS/Atom feed from URL
   */
  async parseFeed(url: string): Promise<ParsedFeed> {
    try {
      const feed = await this.parser.parseURL(url);
      return {
        title: feed.title || 'Unknown',
        items: (feed.items || []).map((item) => ({
          title: item.title || '',
          link: item.link || '',
          pubDate: item.pubDate || item.isoDate || new Date().toISOString(),
          content: item.content || item['content:encoded'] || '',
          contentSnippet: item.contentSnippet || item.summary || '',
          isoDate: item.isoDate || item.pubDate,
        })),
      };
    } catch (error) {
      this.logger.error(`Failed to parse RSS feed ${url}: ${error}`);
      throw error;
    }
  }

  /**
   * Parse multiple feeds concurrently
   */
  async parseMultipleFeeds(urls: string[]): Promise<ParsedFeed[]> {
    const results = await Promise.allSettled(
      urls.map((url) => this.parseFeed(url)),
    );

    return results
      .filter(
        (result): result is PromiseFulfilledResult<ParsedFeed> =>
          result.status === 'fulfilled',
      )
      .map((result) => result.value);
  }
}
