// DTO for Verdict of the People voting
export class VerdictVoteDto {
  choice: 'oui' | 'non';
}

export class VerdictResponseDto {
  question: string | null;
  oui: number;
  non: number;
  total: number;
  userVote: string | null;
  percentOui: number;
  percentNon: number;
}
