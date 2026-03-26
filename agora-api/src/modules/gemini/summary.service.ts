import { Injectable } from '@nestjs/common';
import { GeminiService } from './gemini.service';
import { SummaryResult } from './summary.types';
import { createHash } from 'crypto';

@Injectable()
export class SummaryService {
  constructor(private readonly geminiService: GeminiService) {}

  async generateSummary(
    content: string,
    title: string,
    zone: string,
  ): Promise<SummaryResult | null> {
    // Check cache first
    const cacheKey = `summary:${createHash('md5')
      .update(title + content)
      .digest('hex')}`;

    try {
      const cached = await this.getCachedResult(cacheKey);
      if (cached) {
        return cached;
      }
    } catch (error) {
      console.warn('Cache check failed, proceeding with analysis');
    }

    // Strip HTML tags and truncate content
    const cleanContent = this.stripHtml(content).substring(0, 3000);

    const prompt = `You are an editor for AGORA, a French community platform.
Analyze this [ZONE] article and respond ONLY with valid JSON:
{
  "excerpt": "1-2 sentence summary in French, max 160 chars",
  "keyPoints": ["point1", "point2", "point3"],
  "readTime": number in minutes,
  "tags": ["tag1", "tag2", "tag3"]
}
Title: ${title}
Content: ${cleanContent}
Zone: ${zone}`;

    const response = await this.geminiService.callGemini(prompt);

    if (!response) {
      // If Gemini fails: return null
      return null;
    }

    try {
      const parsed = JSON.parse(response);
      const result: SummaryResult = {
        excerpt: parsed.excerpt || '',
        keyPoints: Array.isArray(parsed.keyPoints) ? parsed.keyPoints : [],
        readTime: Math.max(1, Math.min(30, parsed.readTime || 5)),
        tags: Array.isArray(parsed.tags) ? parsed.tags : [],
      };

      // Cache the result
      await this.cacheResult(cacheKey, result);
      return result;
    } catch (parseError) {
      console.error('Failed to parse Gemini response:', parseError);
      return null;
    }
  }

  private stripHtml(html: string): string {
    return html.replace(/<[^>]*>/g, '');
  }

  private async getCachedResult(key: string): Promise<SummaryResult | null> {
    try {
      // This would need Redis client injection
      // For now, return null (no caching)
      return null;
    } catch (error) {
      return null;
    }
  }

  private async cacheResult(key: string, result: SummaryResult): Promise<void> {
    try {
      // This would need Redis client injection
      // For now, do nothing (no caching)
      // In production: await this.redis.setex(key, 86400, JSON.stringify(result));
    } catch (error) {
      console.warn('Failed to cache summary result:', error);
    }
  }
}
