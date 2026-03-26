import { Injectable } from '@nestjs/common';
import { db } from '../../db';
import { users } from '../../db/schema';
import { articles } from '../../db/schema';
import { eq, desc, gte } from 'drizzle-orm';

export interface HallOfFameEntry {
  id: number;
  username: string;
  avatar?: string;
  score: number;
  rank: number;
  badge?: string;
}

export interface HallOfFameResponse {
  period: string;
  topUsers: HallOfFameEntry[];
  topArticles: Array<{
    id: number;
    title: string;
    slug: string;
    zone: string;
    score: number;
    rank: number;
  }>;
  generatedAt: string;
}

@Injectable()
export class HallOfFameService {
  async getHallOfFame(
    period: 'week' | 'month' | 'alltime' = 'week',
  ): Promise<HallOfFameResponse> {
    const now = new Date();
    let startDate: Date;

    switch (period) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case 'alltime':
      default:
        startDate = new Date(0); // Beginning of time
        break;
    }

    // Get top users by score
    const topUsersQuery =
      period === 'alltime'
        ? db
            .select({
              id: users.id,
              username: users.username,
              avatar: users.avatar,
              score: users.score,
            })
            .from(users)
            .orderBy(desc(users.score))
            .limit(10)
        : db
            .select({
              id: users.id,
              username: users.username,
              avatar: users.avatar,
              score: users.score,
            })
            .from(users)
            .where(gte(users.createdAt, startDate))
            .orderBy(desc(users.score))
            .limit(10);

    const topUsersRaw = await topUsersQuery;

    // Add ranks and badges
    const topUsers: HallOfFameEntry[] = topUsersRaw.map((user, index) => ({
      id: user.id,
      username: user.username,
      avatar: user.avatar || undefined,
      score: Number(user.score) || 0,
      rank: index + 1,
      badge: this.getBadgeForRank(index + 1),
    }));

    // Get top articles
    const topArticlesQuery =
      period === 'alltime'
        ? db
            .select({
              id: articles.id,
              title: articles.title,
              slug: articles.slug,
              zone: articles.zone,
              reliabilityScore: articles.reliabilityScore,
            })
            .from(articles)
            .orderBy(desc(articles.reliabilityScore))
            .limit(5)
        : db
            .select({
              id: articles.id,
              title: articles.title,
              slug: articles.slug,
              zone: articles.zone,
              reliabilityScore: articles.reliabilityScore,
            })
            .from(articles)
            .where(gte(articles.publishedAt, startDate))
            .orderBy(desc(articles.reliabilityScore))
            .limit(5);

    const topArticlesRaw = await topArticlesQuery;

    const topArticles = topArticlesRaw.map((article, index) => ({
      id: article.id,
      title: article.title,
      slug: article.slug,
      zone: article.zone,
      score: Number(article.reliabilityScore) || 0,
      rank: index + 1,
    }));

    return {
      period,
      topUsers,
      topArticles,
      generatedAt: now.toISOString(),
    };
  }

  private getBadgeForRank(rank: number): string {
    switch (rank) {
      case 1:
        return '🥇';
      case 2:
        return '🥈';
      case 3:
        return '🥉';
      default:
        return '';
    }
  }
}
