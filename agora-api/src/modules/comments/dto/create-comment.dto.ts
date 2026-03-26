import {
  IsString,
  IsInt,
  IsOptional,
  MinLength,
  MaxLength,
  IsEnum,
} from 'class-validator';

export class CreateCommentDto {
  @IsString()
  @MinLength(2, {
    message: 'Le commentaire doit contenir au moins 2 caractères',
  })
  @MaxLength(1000, {
    message: 'Le commentaire ne peut pas dépasser 1000 caractères',
  })
  content: string;

  @IsInt()
  targetId: number;

  @IsString()
  @IsEnum(['article', 'annonce', 'debat', 'avis'], {
    message: 'targetType doit être: article, annonce, debat, ou avis',
  })
  targetType: 'article' | 'annonce' | 'debat' | 'avis';

  @IsOptional()
  @IsInt()
  parentId?: number;
}

export class UpdateCommentDto {
  @IsString()
  @MinLength(2, {
    message: 'Le commentaire doit contenir au least 2 caractères',
  })
  @MaxLength(1000, {
    message: 'Le commentaire ne peut pas dépasser 1000 caractères',
  })
  content: string;
}

export class CommentResponseDto {
  id: number;
  content: string;
  authorId: number;
  author?: {
    id: number;
    username: string;
    avatar?: string;
    score?: number;
    badges?: string[];
  };
  targetId: number;
  targetType: string;
  parentId?: number;
  depth: number;
  likesCount: number;
  repliesCount: number;
  userLiked?: boolean;
  edited: boolean;
  editedAt?: Date;
  createdAt: Date;
  deletedAt?: Date;
  replies?: CommentResponseDto[];
}

export class CommentWithRepliesDto extends CommentResponseDto {}
