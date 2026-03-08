import React from 'react';
import { ArticleCard } from '@/components/cards/ArticleCard';
import { articlesAPI } from '@/lib/api';
import { Article } from '@/types/article';

export default async function EconomePage() {
  let articles: Article[] = [];
  
  try {
    const res = await articlesAPI.getAll({ zone: 'pulse' }) as { data: Article[]; meta: unknown };
    articles = res.data?.filter(a => a.zone === 'economie') || [];
  } catch (error) {
    console.error('Error fetching economie articles:', error);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">📈 Économie</h1>
      <p className="text-gray-400">Marchés, business et finances</p>
      
      {articles.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-4xl mb-4">📈</p>
          <p className="font-bold text-white">Aucune actualité économique</p>
          <p className="text-sm mt-1">Sois le premier à partager</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {articles.map((a) => (
            <ArticleCard key={a.id} {...a} />
          ))}
        </div>
      )}
    </div>
  );
}
