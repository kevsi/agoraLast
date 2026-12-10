/**
 * Projection UI d'un commentaire, telle que les composants de
 * `components/comments/` la manipulent : l'API renvoie des ids numériques,
 * l'interface travaille en chaîne de caractères (ancres `#comment-<id>`).
 *
 * Ne pas confondre avec `@/types/comment` (forme du domaine, ids numériques),
 * utilisée par `hooks/useComments`.
 */
export interface CommentView {
  id: string;
  content: string;
  authorId: string;
  targetId?: string;
  targetType?: string;
  parentId?: string | null;
  depth?: 0 | 1;
  likesCount: number;
  repliesCount: number;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt?: string;
  userLiked?: boolean;
  author?: {
    username: string;
    avatar?: string;
    reputation?: number;
  };
  pinnedAt?: string | null;
}
