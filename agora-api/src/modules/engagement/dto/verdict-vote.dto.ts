// DTO for Verdict of the People voting
import { IsIn } from 'class-validator';

/**
 * Les décorateurs ne sont pas décoratifs : le `ValidationPipe` global tourne
 * en `whitelist` + `forbidNonWhitelisted`, donc une classe sans décorateur
 * fait rejeter TOUTES ses propriétés ("property choice should not exist").
 * Le vote était donc impossible à émettre (audit du 2026-12-13).
 */
export class VerdictVoteDto {
  @IsIn(['oui', 'non'], { message: 'choice doit etre: oui ou non' })
  choice: "oui" | "non";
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