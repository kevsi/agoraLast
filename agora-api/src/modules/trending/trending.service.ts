import { Injectable } from '@nestjs/common';
import { db } from '../../db';
import { articles, debates } from '../../db/schema';
import { desc, sql } from 'drizzle-orm';

@Injectable()
export class TrendingService {
  async getTrendingArticles(limit = 10) {
    return db
      .select()
      .from(articles)
      .orderBy(desc(articles.viewCount))
      .limit(limit);
  }

  async getTrendingDebates(limit = 10) {
    return db
      .select()
      .from(debates)
      .orderBy(desc(sql`${debates.pourCount} + ${debates.contreCount}`))
      .limit(limit);
  }

  async getFeatured() {
    return db
      .select()
      .from(articles)
      .where(sql`${articles.isFeatured} = true`)
      .limit(5);
  }
}
