import { Injectable } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class GeminiService {
  private genAI: GoogleGenerativeAI;
  private model: any;
  private dailyRequestCount = 0;
  private lastResetDate = new Date();

  constructor() {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is required');
    }

    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.model = this.genAI.getGenerativeModel({
      model: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
    });
  }

  async callGemini(prompt: string): Promise<string | null> {
    try {
      // Check daily quota
      if (this.getRemainingQuota() <= 0) {
        console.warn('Gemini daily quota exceeded');
        return null;
      }

      this.dailyRequestCount++;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      return text;
    } catch (error: any) {
      console.error('Gemini API error:', error);

      // Handle rate limiting with retry
      if (error.status === 429) {
        console.log('Rate limited, retrying after 1000ms...');
        await new Promise((resolve) => setTimeout(resolve, 1000));

        try {
          const result = await this.model.generateContent(prompt);
          const response = await result.response;
          return response.text();
        } catch (retryError) {
          console.error('Gemini retry failed:', retryError);
          return null;
        }
      }

      return null;
    }
  }

  getRemainingQuota(): number {
    const now = new Date();

    // Reset counter at midnight UTC
    if (now.toDateString() !== this.lastResetDate.toDateString()) {
      this.dailyRequestCount = 0;
      this.lastResetDate = now;
    }

    return Math.max(0, 1400 - this.dailyRequestCount);
  }
}
