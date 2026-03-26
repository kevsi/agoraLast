import { Injectable } from '@nestjs/common';
import { db } from '../../db';
import { articles, debates, annonces, users } from '../../db/schema';
import { like, or, sql } from 'drizzle-orm';

@Injectable()
export class SearchService {
  async search(query: string, type?: string) {
    const searchPattern = `%${query}%`;

    if (type === 'articles') {
      return db
        .select()
        .from(articles)
        .where(
          or(
            like(articles.title, searchPattern),
            like(articles.content, searchPattern),
          ),
        );
    }

    if (type === 'debates') {
      return db
        .select()
        .from(debates)
        .where(
          or(
            like(debates.title, searchPattern),
            like(debates.description, searchPattern),
          ),
        );
    }

    if (type === 'annonces') {
      return db
        .select()
        .from(annonces)
        .where(
          or(
            like(annonces.title, searchPattern),
            like(annonces.description, searchPattern),
          ),
        );
    }

    if (type === 'users') {
      return db
        .select()
        .from(users)
        .where(
          or(
            like(users.username, searchPattern),
            like(users.displayName, searchPattern),
          ),
        );
    }

    // Search all
    const [articlesResults, debatesResults, annoncesResults, usersResults] =
      await Promise.all([
        db
          .select()
          .from(articles)
          .where(
            or(
              like(articles.title, searchPattern),
              like(articles.content, searchPattern),
            ),
          )
          .limit(10),
        db
          .select()
          .from(debates)
          .where(
            or(
              like(debates.title, searchPattern),
              like(debates.description, searchPattern),
            ),
          )
          .limit(10),
        db
          .select()
          .from(annonces)
          .where(
            or(
              like(annonces.title, searchPattern),
              like(annonces.description, searchPattern),
            ),
          )
          .limit(10),
        db
          .select()
          .from(users)
          .where(
            or(
              like(users.username, searchPattern),
              like(users.displayName, searchPattern),
            ),
          )
          .limit(10),
      ]);

    return {
      articles: articlesResults,
      debates: debatesResults,
      annonces: annoncesResults,
      users: usersResults,
    };
  }
}
