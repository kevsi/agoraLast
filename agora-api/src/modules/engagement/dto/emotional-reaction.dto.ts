// DTO for Emotional Reactions (#25)
export class EmotionalReactionDto {
  reactionType: 'mindblown' | 'hot' | 'skeptical' | 'confused';
}

export class EmotionalReactionsResponseDto {
  mindblown: number;
  hot: number;
  skeptical: number;
  confused: number;
  total: number;
  userReaction: string | null;
  dominantReaction: string | null;
}
