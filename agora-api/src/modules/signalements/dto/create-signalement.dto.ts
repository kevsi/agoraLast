import { IsEnum, IsNumber, IsString, IsOptional } from 'class-validator';

export enum SignalementType {
  ARTICLE = 'article',
  COMMENT = 'comment',
  USER = 'user',
  ANNONCE = 'annonce',
  DEBATE = 'debate',
}

export class CreateSignalementDto {
  @IsEnum(SignalementType)
  type: SignalementType;

  @IsNumber()
  targetId: number;

  @IsString()
  reason: string;

  @IsOptional()
  @IsString()
  description?: string;
}
