import { Injectable } from '@nestjs/common';
import { GeminiService } from './gemini.service';

@Injectable()
export class WritingAssistantService {
  constructor(private readonly geminiService: GeminiService) {}

  private dailyWritingCalls = 0;
  private lastWritingResetDate = new Date();

  async improveText(text: string, instruction: string): Promise<string | null> {
    // Check writing assistant quota (max 50 calls/day)
    if (this.getRemainingWritingQuota() <= 0) {
      return null;
    }

    this.dailyWritingCalls++;

    const prompt = `You are a writing assistant for a French community platform.
Improve this text according to the instruction: ${instruction}
Respond ONLY with the improved text, no explanation.
Text to improve: ${text}`;

    const response = await this.geminiService.callGemini(prompt);
    return response;
  }

  async generateOutline(title: string, zone: string): Promise<string[] | null> {
    // Check writing assistant quota
    if (this.getRemainingWritingQuota() <= 0) {
      return null;
    }

    this.dailyWritingCalls++;

    const prompt = `You are a content planner for a French community platform.
Generate an outline for an article with this title in the ${zone} zone.
Respond ONLY with a JSON array of section headings.
Title: ${title}`;

    const response = await this.geminiService.callGemini(prompt);

    if (!response) {
      return null;
    }

    try {
      const outline = JSON.parse(response);
      return Array.isArray(outline) ? outline : [];
    } catch (parseError) {
      console.error('Failed to parse outline response:', parseError);
      return null;
    }
  }

  async suggestTitle(content: string, zone: string): Promise<string[] | null> {
    // Check writing assistant quota
    if (this.getRemainingWritingQuota() <= 0) {
      return null;
    }

    this.dailyWritingCalls++;

    const prompt = `You are a headline writer for a French community platform.
Generate 3 alternative titles for this content in the ${zone} zone.
Respond ONLY with a JSON array of titles.
Content: ${content}`;

    const response = await this.geminiService.callGemini(prompt);

    if (!response) {
      return null;
    }

    try {
      const titles = JSON.parse(response);
      return Array.isArray(titles) ? titles : [];
    } catch (parseError) {
      console.error('Failed to parse title suggestions:', parseError);
      return null;
    }
  }

  private getRemainingWritingQuota(): number {
    const now = new Date();

    // Reset counter at midnight UTC
    if (now.toDateString() !== this.lastWritingResetDate.toDateString()) {
      this.dailyWritingCalls = 0;
      this.lastWritingResetDate = now;
    }

    return Math.max(0, 50 - this.dailyWritingCalls);
  }
}
