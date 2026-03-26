import { Injectable } from '@nestjs/common';
import { ArticlesService } from '../articles/articles.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class FeedService {
  constructor(
    private readonly articlesService: ArticlesService,
    private readonly usersService: UsersService,
  ) {}

  async getDiscoverFeed(limit = 20, page = 1) {
    const articles = await this.articlesService.findAll(page, limit, undefined);
    // Ajout du total réel SQL (déjà inclus dans articlesService.findAll)
    return articles;
  }

  async getPersonalizedFeed(userId: number, limit = 20, page = 1) {
    // Get user preferences
    const user = await this.usersService.findOne(userId);

    if (!user || !user.preferredZones || user.preferredZones.length === 0) {
      // Fall back to discover if no preferences
      return this.getDiscoverFeed(limit, page);
    }

    // Get articles from preferred zones
    const articles = await this.articlesService.findAll(
      page,
      limit,
      user.preferredZones[0], // Primary zone
    );

    // If not enough articles, fill with other content
    if (articles.data && articles.data.length < limit) {
      const moreArticles = await this.articlesService.findAll(
        1,
        limit - articles.data.length,
        undefined,
      );

      return {
        ...articles,
        data: [...articles.data, ...(moreArticles.data || [])],
      };
    }

    return articles;
  }
}
