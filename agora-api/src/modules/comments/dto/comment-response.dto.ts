export interface CommentResponseDto {
  id: number;
  content: string;
  authorId: number;
  targetId: number;
  targetType: string;
  parentId?: number | null;
  depth: number;
  likesCount: number;
  repliesCount: number;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  isEdited: boolean;
  isDeleted: boolean;
  userLiked: boolean;
  isPinned: boolean;
  author?: {
    id: number;
    username: string;
    avatar?: string | null;
    score: number;
    badges: string[];
  };
}
