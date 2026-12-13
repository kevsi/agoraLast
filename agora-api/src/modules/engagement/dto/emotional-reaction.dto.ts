// DTO for Emotional Reactions (#25)
import { IsIn } from 'class-validator';

/** Sans décorateur, le `ValidationPipe` global rejette `reactionType`. */
export class EmotionalReactionDto {
  @IsIn(['mindblown', 'hot', 'skeptical', 'confused'], {
    message: 'reactionType doit etre: mindblown, hot, skeptical ou confused',
  })
  reactionType: "mindblown" | "hot" | "skeptical" | "confused";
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