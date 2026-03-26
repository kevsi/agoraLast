import {
  IsString,
  IsOptional,
  IsEnum,
  IsUrl,
  IsBoolean,
} from 'class-validator';

export enum ArticleType {
  ARTICLE = 'article',
  AVIS = 'avis',
  TUTO = 'tuto',
  DOSSIER = 'dossier',
}

export class UpdateArticleDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsString()
  excerpt?: string;

  @IsOptional()
  @IsUrl()
  coverImage?: string;

  @IsOptional()
  @IsString()
  coverImagePublicId?: string;

  @IsOptional()
  @IsEnum(ArticleType)
  type?: ArticleType;

  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @IsOptional()
  @IsEnum(ArticleType)
  zone?: ArticleType;
}
