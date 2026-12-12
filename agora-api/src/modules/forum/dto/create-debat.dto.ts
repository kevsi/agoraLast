import { IsString, IsOptional, Allow, IsIn } from 'class-validator';

/** Même taxonomie que l'enum `debate_category` en base (migration 0005). */
export const DEBATE_CATEGORIES = [
  'arenes',
  'chaos-board',
  'discussions',
  'hall-of-fame',
] as const;

export class CreateDebatDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  /**
   * Taxonomie affichée par les sous-pages forum ; absent -> 'discussions'
   * (défaut de la colonne).
   */
  @IsOptional()
  @IsIn(DEBATE_CATEGORIES)
  category?: (typeof DEBATE_CATEGORIES)[number];

  @IsOptional()
  @Allow()
  authorId?: number;
}
