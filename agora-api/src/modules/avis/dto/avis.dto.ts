import {
  IsString,
  IsInt,
  IsArray,
  IsDateString,
  IsOptional,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class ChoiceItemDto {
  @IsString()
  label: string;

  @IsString()
  emoji: string;

  @IsString()
  color: string;
}

export class CreateAvisChoicesDto {
  @IsString()
  label: string; // Question posée

  @IsDateString()
  deadline: string; // ISO date string (future date)

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ChoiceItemDto)
  choices: ChoiceItemDto[];
}

export class AvisChoiceResponseDto {
  id: number;
  articleId: number;
  label: string;
  emoji: string;
  color: string;
  votesCount: number;
  order: number;
  createdAt: Date;
}

export class AvisChoicesResultDto {
  choices: {
    id: number;
    label: string;
    emoji: string;
    color: string;
    count: number;
    percent: number;
  }[];
  question: string; // choicesLabel from article
  totalVotes: number;
  isExpired: boolean;
  timeRemaining: string; // "2j 14h", "23h", "30min", "Expiré"
  userVote?: {
    choiceId: number;
    choiceLabel: string;
  };
  distribution: {
    choiceId: number;
    label: string;
    emoji: string;
    color: string;
    count: number;
    percent: number;
  }[];
}

export class VoteDto {
  @IsInt()
  choiceId: number;
}
