// DTO for Thermometer of Truth voting
import { IsEnum } from 'class-validator';

export class ReliabilityVoteDto {
  @IsEnum(['fiable', 'douteux', 'faux'])
  vote: 'fiable' | 'douteux' | 'faux';
}

export class ReliabilityResponseDto {
  score: number;
  votes: number;
  breakdown: { fiable: number; douteux: number; faux: number };
  userVote: string | null;
}
