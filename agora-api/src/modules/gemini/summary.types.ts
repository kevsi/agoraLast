export interface SummaryResult {
  excerpt: string; // 1-2 sentences, max 160 chars
  keyPoints: string[]; // 3-5 bullet points
  readTime: number; // estimated read time in minutes
  tags: string[]; // 3-5 suggested tags
}
