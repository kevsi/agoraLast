// DTO for joining a confrontation (#18)
export class ConfrontationJoinDto {
  content: string; // HTML content
}

export class ConfrontationResponseDto {
  id: number;
  confrontationType: boolean;
  verdictQuestion: string | null;
  author1Id: number;
  author1Name: string;
  content1: string;
  author2Id: number | null;
  author2Name: string | null;
  content2: string | null;
  score1: number;
  score2: number;
  total: number;
  userVote: string | null;
  result: string | null;
}
