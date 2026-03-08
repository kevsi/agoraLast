// DTO for Difficulty Level voting (#20)
export class DifficultyVoteDto {
  level: 'debutant' | 'intermediaire' | 'avance';
}

export class DifficultyResponseDto {
  level: string | null;
  votes: number;
  userVote: string | null;
  distribution: {
    debutant: number;
    intermediaire: number;
    avance: number;
  };
}
