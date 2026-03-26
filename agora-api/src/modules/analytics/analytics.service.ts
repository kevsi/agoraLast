import { Injectable } from '@nestjs/common';
import { db, schema } from '../../db';
import { eq, desc, count, sql } from 'drizzle-orm';

const { articles, votes, comments, users } = schema;

@Injectable()
export class AnalyticsService {
  async getUserStats(userId: number) {
    // Statistiques de base pour l'utilisateur
    const [articleCount, voteCount, commentCount] = await Promise.all([
      db
        .select({ count: count() })
        .from(articles)
        .where(eq(articles.authorId, userId))
        .then((res) => res[0]?.count || 0),

      db
        .select({ count: count() })
        .from(votes)
        .where(eq(votes.userId, userId))
        .then((res) => res[0]?.count || 0),

      db
        .select({ count: count() })
        .from(comments)
        .where(eq(comments.authorId, userId))
        .then((res) => res[0]?.count || 0),
    ]);

    // Calculer la réputation (votes upvotes sur les articles de l'utilisateur)
    const reputationQuery = await db
      .select({
        totalReputation:
          sql<number>`COALESCE(SUM(CASE WHEN ${votes.voteType} = 'up' THEN 1 ELSE -1 END), 0)`.as(
            'totalReputation',
          ),
      })
      .from(votes)
      .leftJoin(articles, eq(votes.targetId, articles.id))
      .where(eq(articles.authorId, userId));

    const totalVotes = reputationQuery[0]?.totalReputation || 0;

    return {
      totalVotes,
      articlesCount: articleCount,
      votesGiven: voteCount,
      commentsCount: commentCount,
      reputation: totalVotes,
    };
  }

  async getReputationHistory(userId: number) {
    // Historique de réputation sur les 30 derniers jours
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const reputationHistory = await db
      .select({
        date: sql<string>`DATE(${votes.createdAt})`.as('date'),
        reputation:
          sql<number>`SUM(CASE WHEN ${votes.voteType} = 'up' THEN 1 ELSE -1 END)`.as(
            'reputation',
          ),
      })
      .from(votes)
      .leftJoin(articles, eq(votes.targetId, articles.id))
      .where(
        sql`${articles.authorId} = ${userId} AND ${votes.createdAt} >= ${thirtyDaysAgo}`,
      )
      .groupBy(sql`DATE(${votes.createdAt})`)
      .orderBy(sql`DATE(${votes.createdAt})`);

    return reputationHistory.map((item) => ({
      date: item.date,
      reputation: Number(item.reputation) || 0,
    }));
  }

  async getRecentActivity(userId: number) {
    // Activité récente de l'utilisateur
    const recentArticles = await db
      .select({
        id: articles.id,
        type: sql<string>`'article'`.as('type'),
        content: articles.title,
        date: sql<string>`DATE(${articles.createdAt})`.as('date'),
      })
      .from(articles)
      .where(eq(articles.authorId, userId))
      .orderBy(desc(articles.createdAt))
      .limit(5);

    const recentComments = await db
      .select({
        id: comments.id,
        type: sql<string>`'comment'`.as('type'),
        content: comments.content,
        date: sql<string>`DATE(${comments.createdAt})`.as('date'),
      })
      .from(comments)
      .where(eq(comments.authorId, userId))
      .orderBy(desc(comments.createdAt))
      .limit(5);

    // Combiner et trier les activités
    const allActivities = [...recentArticles, ...recentComments]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10);

    return allActivities.map((activity) => ({
      id: activity.id.toString(),
      type: activity.type,
      content:
        activity.type === 'article'
          ? `Publié: ${activity.content}`
          : `Commenté: ${activity.content.substring(0, 100)}...`,
      date: new Date(activity.date).toLocaleDateString('fr-FR'),
    }));
  }
}
