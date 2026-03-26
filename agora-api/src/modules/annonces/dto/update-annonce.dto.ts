import {
  IsString,
  IsOptional,
  IsEnum,
  IsEmail,
  IsArray,
  IsBoolean,
} from 'class-validator';

export enum AnnonceCategory {
  SALE = 'sale',
  RENT = 'rent',
  JOB = 'job',
  EVENT = 'event',
  OTHER = 'other',
}

export class UpdateAnnonceDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  price?: string;

  @IsOptional()
  @IsEnum(AnnonceCategory)
  category?: AnnonceCategory;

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
  @IsBoolean()
  isActive?: boolean;
}
