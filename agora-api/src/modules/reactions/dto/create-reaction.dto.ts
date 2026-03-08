import { IsNumber, IsEnum, IsString } from 'class-validator';

export enum ReactionType {
  LIKE = 'like',
  LOVE = 'love',
  HAHA = 'haha',
  WOW = 'wow',
  SAD = 'sad',
  ANGRY = 'angry',
}

export class CreateReactionDto {
  @IsNumber()
  targetId: number;

  @IsString()
  targetType: string;

  @IsEnum(ReactionType)
  reactionType: ReactionType;
}
