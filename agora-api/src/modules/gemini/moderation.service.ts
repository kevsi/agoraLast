import { Injectable } from '@nestjs/common';
import { GeminiService } from './gemini.service';
import { ModerationResult, ModerationFlag } from './moderation.types';
import { createHash } from 'crypto';

@Injectable()
export class ModerationService {
  constructor(private readonly geminiService: GeminiService) {}

  async analyzeComment(content: string): Promise<ModerationResult> {
    // Check cache first
    const cacheKey = `moderation:${createHash('md5').update(content).digest('hex')}`;

    try {
      const cached = await this.getCachedResult(cacheKey);
      if (cached) {
        return cached;
      }
    } catch (error) {
      console.warn('Cache check failed, proceeding with analysis');
    }

    const prompt = `Analyze this comment for a community platform. 
Respond ONLY with valid JSON, no markdown, no explanation:
{
  "approved": boolean,
  "score": number between 0-100 (100=most toxic),
  "reason": string or null,
  "flags": array of: HATE_SPEECH|HARASSMENT|SPAM|MISINFORMATION|VIOLENCE|NONE
}
Comment to analyze: ${content}`;

    const response = await this.geminiService.callGemini(prompt);

    if (!response) {
      // If Gemini returns null (quota/error): approved = true by default
      const defaultResult: ModerationResult = {
        approved: true,
        score: 0,
        reason: null,
        flags: [ModerationFlag.NONE],
      };

      // Cache the default result
      await this.cacheResult(cacheKey, defaultResult);
      return defaultResult;
    }

    try {
      const parsed = JSON.parse(response);
      const result: ModerationResult = {
        approved: parsed.approved ?? true,
        score: Math.max(0, Math.min(100, parsed.score ?? 0)),
        reason: parsed.reason ?? null,
        flags: parsed.flags
          ?.map(
            (flag: string) =>
              ModerationFlag[flag as keyof typeof ModerationFlag],
          )
          .filter(Boolean) || [ModerationFlag.NONE],
      };

      // Cache the result
      await this.cacheResult(cacheKey, result);
      return result;
    } catch (parseError) {
      console.error('Failed to parse Gemini response:', parseError);

      // If JSON parsing fails: approved = true by default
      const defaultResult: ModerationResult = {
        approved: true,
        score: 0,
        reason: null,
        flags: [ModerationFlag.NONE],
      };

      await this.cacheResult(cacheKey, defaultResult);
      return defaultResult;
    }
  }

  private async getCachedResult(key: string): Promise<ModerationResult | null> {
    try {
      // This would need Redis client injection
      // For now, return null (no caching)
      return null;
    } catch (error) {
      return null;
    }
  }

  private async cacheResult(
    key: string,
    result: ModerationResult,
  ): Promise<void> {
    try {
      // This would need Redis client injection
      // For now, do nothing (no caching)
      // In production: await this.redis.setex(key, 3600, JSON.stringify(result));
    } catch (error) {
      console.warn('Failed to cache moderation result:', error);
    }
  }
}
