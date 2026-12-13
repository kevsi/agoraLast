// DTO for Difficulty Level voting (#20)
import { IsIn } from 'class-validator';

/** Sans décorateur, le `ValidationPipe` global rejette `level` : vote impossible. */
export class DifficultyVoteDto {
  @IsIn(['debutant', 'intermediaire', 'avance'], {
    message: 'level doit etre: debutant, intermediaire ou avance',
  })
  level: "debutant" | "intermediaire" | "avance";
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