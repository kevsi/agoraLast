import { Injectable } from '@nestjs/common';
import { db, schema } from '../../db';
import { sql, eq, and } from 'drizzle-orm';

const { tags } = schema;

@Injectable()
export class TagsService {
  async search(query: string) {
    // ...search tags by query...
  }

  async getPopular() {
    // Classement des tags par popularité
    return db
      .select({ name: tags.name, count: sql`COUNT(*)` })
      .from(tags)
      .groupBy(tags.name)
      .orderBy(sql`COUNT(*) DESC`)
      .limit(20);
  }

  async addTag(articleId: number, tag: string) {
    return db.insert(tags).values({ articleId, name: tag });
  }

  async removeTag(articleId: number, tag: string) {
    return db
      .delete(tags)
      .where(and(eq(tags.articleId, articleId), eq(tags.name, tag)));
  }
}
