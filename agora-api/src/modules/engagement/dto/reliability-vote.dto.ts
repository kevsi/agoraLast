// DTO for Thermometer of Truth voting
export class ReliabilityVoteDto {
  vote: 'fiable' | 'douteux' | 'faux';
}

export class ReliabilityResponseDto {
  score: number;
  votes: number;
  userVote: string | null;
}
