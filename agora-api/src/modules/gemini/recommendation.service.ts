import { Injectable } from '@nestjs/common';
import { db, schema } from '../../db';
import { eq, desc, sql, count, and, ne } from 'drizzle-orm';
import { GeminiService } from './gemini.service';

const { articles, users, votes, tags } = schema;

@Injectable()
export class RecommendationService {
  constructor(private readonly geminiService: GeminiService) {}

  async getRecommendations(userId: number): Promise<number[]> {
    // Step 1 - Build user profile
    const userProfile = await this.buildUserProfile(userId);

    // Step 2 - If user has < 3 interactions, return trending articles
    if (userProfile.totalInteractions < 3) {
      return this.getTrendingArticles();
    }

    // Step 3 - Get candidate articles
    const candidateArticles = await this.getCandidateArticles(
      userProfile,
      userId,
    );

    // Step 4 - Build Gemini prompt
    const prompt = this.buildRecommendationPrompt(
      userProfile,
      candidateArticles,
    );

    // Step 5 - Call Gemini
    const response = await this.geminiService.callGemini(prompt);

    if (!response) {
      return this.getTrendingArticles();
    }

    try {
      const recommendedIds = JSON.parse(response);
      return Array.isArray(recommendedIds)
        ? recommendedIds.slice(0, 10)
        : this.getTrendingArticles();
    } catch (parseError) {
      console.error('Failed to parse Gemini response:', parseError);
      return this.getTrendingArticles();
    }
  }

  private async buildUserProfile(userId: number) {
    // Get last 10 articles voted by user (using votes as proxy for views)
    const votedArticles = await db
      .select({
        articleId: votes.targetId,
        createdAt: votes.createdAt,
        article: articles,
      })
      .from(votes)
      .leftJoin(articles, eq(votes.targetId, articles.id))
      .where(and(eq(votes.userId, userId), eq(votes.targetType, 'article')))
      .orderBy(desc(votes.createdAt))
      .limit(10);

    // Get last 5 articles liked/voted by user (up votes only)
    const likedArticles = await db
      .select({
        articleId: votes.targetId,
        createdAt: votes.createdAt,
        article: articles,
      })
      .from(votes)
      .leftJoin(articles, eq(votes.targetId, articles.id))
      .where(
        and(
          eq(votes.userId, userId),
          eq(votes.targetType, 'article'),
          eq(votes.voteType, 'up'),
        ),
      )
      .orderBy(desc(votes.createdAt))
      .limit(5);

    // Get user's preferred zones from voted articles
    const zoneStats = await db
      .select({
        zone: articles.zone,
        count: count(articles.id),
      })
      .from(articles)
      .leftJoin(
        votes,
        and(eq(articles.id, votes.targetId), eq(votes.targetType, 'article')),
      )
      .where(eq(votes.userId, userId))
      .groupBy(articles.zone)
      .orderBy(desc(count(articles.id)));

    // Get tags from articles user interacted with
    const interactedTags = await db
      .select({ tags: articles.tags })
      .from(articles)
      .leftJoin(
        votes,
        and(eq(articles.id, votes.targetId), eq(votes.targetType, 'article')),
      )
      .where(eq(votes.userId, userId))
      .limit(20);

    const allTags = interactedTags.reduce((acc, curr) => {
      if (curr.tags && Array.isArray(curr.tags)) {
        acc.push(...curr.tags);
      }
      return acc;
    }, [] as string[]);

    const uniqueTags = [...new Set(allTags)];

    return {
      zones: zoneStats.map((stat) => stat.zone).filter(Boolean),
      tags: uniqueTags,
      recentTitles: votedArticles
        .map((item) => item.article?.title)
        .filter(Boolean),
      totalInteractions: votedArticles.length + likedArticles.length,
    };
  }

  private async getCandidateArticles(userProfile: any, userId: number) {
    // Get IDs of articles user already interacted with
    const userVotedArticles = await db
      .select({ targetId: votes.targetId })
      .from(votes)
      .where(and(eq(votes.userId, userId), eq(votes.targetType, 'article')));

    const votedIds = userVotedArticles.map((v) => v.targetId);

    // Get 20 recent articles excluding user's own interactions
    const candidateArticles = await db
      .select({
        id: articles.id,
        title: articles.title,
        zone: articles.zone,
        tags: articles.tags,
      })
      .from(articles)
      .where(
        and(
          eq(articles.status, 'published'),
          votedIds.length > 0
            ? sql`${articles.id} NOT IN (${votedIds})`
            : sql`1=1`,
        ),
      )
      .orderBy(desc(articles.createdAt))
      .limit(20);

    return candidateArticles;
  }

  private buildRecommendationPrompt(userProfile: any, candidates: any[]) {
    return `Based on this user profile, suggest article IDs from the
candidate list. Respond ONLY with a JSON array of IDs.
User profile: zones=[${userProfile.zones.join(',')}], tags=[${userProfile.tags.join(',')}], 
recent_titles=[${userProfile.recentTitles.slice(0, 5).join(', ')}]
Candidate articles (id: title: zone: tags):
${candidates.map((c) => `${c.id}: ${c.title}: ${c.zone}: [${(c.tags || []).join(', ')}]`).join('\n')}
Return the 10 most relevant IDs in order: [1,2,3,...]`;
  }

  private async getTrendingArticles(): Promise<number[]> {
    // Fallback to trending logic
    const trending = await db
      .select({ id: articles.id })
      .from(articles)
      .where(eq(articles.status, 'published'))
      .orderBy(desc(articles.viewCount))
      .limit(10);

    return trending.map((article) => article.id);
  }
}
