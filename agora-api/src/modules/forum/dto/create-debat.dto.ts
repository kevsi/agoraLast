import { IsString, IsOptional, Allow } from 'class-validator';

export class CreateDebatDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @Allow()
  authorId?: number;
}
