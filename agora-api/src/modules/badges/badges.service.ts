import { Injectable } from '@nestjs/common';
import { db, schema } from '../../db';
import { eq } from 'drizzle-orm';

const { badges, userBadges } = schema;

@Injectable()
export class BadgesService {
  async getAll() {
    return await db.select().from(badges);
  }

  async getUserBadges(userId: number) {
    // Get badges earned by user with progress
    const userBadgesData = await db
      .select({
        id: badges.id,
        name: badges.name,
        description: badges.description,
        icon: badges.icon,
        progress: userBadges.progress,
        earnedAt: userBadges.earnedAt,
      })
      .from(userBadges)
      .leftJoin(badges, eq(userBadges.badgeId, badges.id))
      .where(eq(userBadges.userId, userId));

    return userBadgesData.map((badge) => ({
      id: badge.id?.toString() || '',
      name: badge.name || 'Badge inconnu',
      description: badge.description || '',
      icon: badge.icon || '🏆',
      progress: badge.progress || 0,
    }));
  }

  async createDefaultBadges() {
    const defaultBadges = [
      {
        name: 'Nouveau',
        description: 'Bienvenue sur Agora!',
        icon: '🌱',
        requirement: 'Inscription',
      },
      {
        name: 'Premier Article',
        description: 'Publié votre premier article',
        icon: '📝',
        requirement: 'Publier 1 article',
      },
      {
        name: 'Écrivain',
        description: 'Publié 10 articles',
        icon: '✍️',
        requirement: 'Publier 10 articles',
      },
      {
        name: 'Expert',
        description: 'Publié 50 articles',
        icon: '🎓',
        requirement: 'Publier 50 articles',
      },
      {
        name: 'Commentateur',
        description: 'Laissé 10 commentaires',
        icon: '💬',
        requirement: 'Faire 10 commentaires',
      },
      {
        name: 'Voteur Actif',
        description: 'Donné 25 votes',
        icon: '👍',
        requirement: 'Donner 25 votes',
      },
      {
        name: 'Réputation',
        description: 'Atteint 100 points de réputation',
        icon: '⭐',
        requirement: '100 points de réputation',
      },
    ];

    for (const badgeData of defaultBadges) {
      await db.insert(badges).values(badgeData).onConflictDoNothing();
    }
  }
}
