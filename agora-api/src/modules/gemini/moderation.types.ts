export enum ModerationFlag {
  HATE_SPEECH = 'HATE_SPEECH',
  HARASSMENT = 'HARASSMENT',
  SPAM = 'SPAM',
  MISINFORMATION = 'MISINFORMATION',
  VIOLENCE = 'VIOLENCE',
  NONE = 'NONE',
}

export interface ModerationResult {
  approved: boolean;
  score: number; // 0-100, 100 = completely toxic
  reason: string | null;
  flags: ModerationFlag[];
}
