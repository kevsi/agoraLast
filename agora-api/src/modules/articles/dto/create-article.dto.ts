import { IsString, IsOptional, IsEnum, IsNumber, IsUrl, Allow } from 'class-validator';

export enum ArticleType {
  ARTICLE = 'article',
  AVIS = 'avis',
  TUTO = 'tuto',
  DOSSIER = 'dossier',
}

export enum ArticleZone {
  PULSE = 'pulse',
  SAVOIR = 'savoir',
  AVIS = 'avis',
  FORUM = 'forum',
  PLACE = 'place',
}

export class CreateArticleDto {
  @IsString()
  title: string;

  @IsString()
  content: string;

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
  @IsEnum(ArticleZone)
  zone?: ArticleZone;

  @IsOptional()
  @Allow()
  authorId?: number;
}
