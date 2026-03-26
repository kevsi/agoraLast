export enum ReliabilityLevel {
  VERIFIED = 'VERIFIED',
  LIKELY_TRUE = 'LIKELY_TRUE',
  UNVERIFIED = 'UNVERIFIED',
  QUESTIONABLE = 'QUESTIONABLE',
  MISLEADING = 'MISLEADING',
}

export interface ReliabilityResult {
  score: number; // 0-100, 100 = most reliable
  level: ReliabilityLevel;
  signals: string[]; // what influenced the score
  warning: string | null; // displayed to readers if score < 40
}
