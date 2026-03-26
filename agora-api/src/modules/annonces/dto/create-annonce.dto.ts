import {
  IsString,
  IsOptional,
  IsEnum,
  IsEmail,
  IsArray,
  Allow,
} from 'class-validator';

export enum AnnonceCategory {
  SALE = 'sale',
  RENT = 'rent',
  JOB = 'job',
  EVENT = 'event',
  OTHER = 'other',
}

export class CreateAnnonceDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsOptional()
  @IsString()
  price?: string;

  @IsEnum(AnnonceCategory)
  category: AnnonceCategory;

  @IsOptional()
  @IsEmail()
  contactEmail?: string;

  @IsOptional()
  @IsString()
  contactPhone?: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @IsOptional()
  @Allow()
  authorId?: number;
}
