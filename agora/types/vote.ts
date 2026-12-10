/**
 * Ligne de la table `votes` renvoyée par l'API (`GET /votes/target/:id/:type`).
 * Le vote est un enum `up` | `down` — il n'y a jamais eu de champ `value`.
 */
export interface Vote {
  id: number;
  userId: number;
  targetId: number;
  targetType: string;
  voteType: 'up' | 'down';
  createdAt: string;
}
