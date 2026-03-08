import { IsString, IsEnum, IsNumber } from 'class-validator';

export enum ArgumentSide {
  POUR = 'pour',
  CONTRE = 'contre',
}

export class CreateArgumentDto {
  @IsString()
  content: string;

  @IsEnum(ArgumentSide)
  side: ArgumentSide;

  @IsNumber()
  debateId: number;
}
