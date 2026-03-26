import { Injectable } from '@nestjs/common';
import { db, schema } from '../../db';
import { eq } from 'drizzle-orm';

const { collections } = schema;

@Injectable()
export class CollectionsService {
  async createCollection(
    userId: number,
    name: string,
    articleIds: string[],
    isPublic: boolean,
  ) {
    const [newCollection] = await db
      .insert(collections)
      .values({
        userId,
        name,
        articleIds: articleIds.join(','),
        isPublic,
      })
      .returning();

    return newCollection;
  }

  async getCollections(userId: number) {
    try {
      const userCollections = await db
        .select()
        .from(collections)
        .where(eq(collections.userId, userId));

      return userCollections.map((collection) => ({
        ...collection,
        articles: collection.articleIds
          ? collection.articleIds.split(',').filter((id) => id.trim())
          : [],
      }));
    } catch (error) {
      // En cas d'erreur (table n'existe pas), retourner un tableau vide
      console.error('Error fetching collections:', error);
      return [];
    }
  }

  async updateCollection(
    id: number,
    name: string,
    articleIds: string[],
    isPublic: boolean,
  ) {
    const [updatedCollection] = await db
      .update(collections)
      .set({ name, articleIds: articleIds.join(','), isPublic })
      .where(eq(collections.id, id))
      .returning();

    return updatedCollection;
  }

  async deleteCollection(id: number) {
    const [deletedCollection] = await db
      .delete(collections)
      .where(eq(collections.id, id))
      .returning();

    return deletedCollection;
  }
}
