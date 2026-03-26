import { Injectable } from '@nestjs/common';
import { GeminiService } from './gemini.service';
import { ReliabilityResult, ReliabilityLevel } from './factcheck.types';

@Injectable()
export class FactCheckService {
  constructor(private readonly geminiService: GeminiService) {}

  async analyzeReliability(
    content: string,
    title: string,
  ): Promise<ReliabilityResult | null> {
    const prompt = `You are a fact-checking assistant for a French news platform.
Analyze this article for reliability signals.
Respond ONLY with valid JSON, no markdown:
{
  "score": number 0-100 (100=most reliable),
  "level": one of: VERIFIED|LIKELY_TRUE|UNVERIFIED|QUESTIONABLE|MISLEADING,
  "signals": ["signal1", "signal2"],
  "warning": string in French or null
}
Important: base your analysis only on writing quality,
source citations, logical consistency, and sensationalism.
Do not assess factual truth of specific claims.
Title: ${title}
Content: ${content.substring(0, 3000)}`;

    const response = await this.geminiService.callGemini(prompt);

    if (!response) {
      return null;
    }

    try {
      const parsed = JSON.parse(response);
      const result: ReliabilityResult = {
        score: Math.max(0, Math.min(100, parsed.score || 50)),
        level: this.parseReliabilityLevel(parsed.level),
        signals: Array.isArray(parsed.signals) ? parsed.signals : [],
        warning: parsed.warning || null,
      };

      return result;
    } catch (parseError) {
      console.error('Failed to parse Gemini response:', parseError);
      return null;
    }
  }

  private parseReliabilityLevel(level: string): ReliabilityLevel {
    const validLevels = Object.values(ReliabilityLevel);
    return validLevels.includes(level as ReliabilityLevel)
      ? (level as ReliabilityLevel)
      : ReliabilityLevel.UNVERIFIED;
  }
}
