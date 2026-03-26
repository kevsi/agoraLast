import {
  IsString,
  IsOptional,
  IsEnum,
  IsNumber,
  IsUrl,
  Allow,
  IsArray,
} from 'class-validator';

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

  // Champs additionnels envoyés par le frontend
  @IsOptional()
  @IsNumber()
  id?: number; // draftId pour mise à jour

  @IsOptional()
  @IsString()
  status?: string; // 'draft' | 'published'

  @IsOptional()
  @IsString()
  readTime?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsString()
  category?: string;
}
