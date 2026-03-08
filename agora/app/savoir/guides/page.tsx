import React from 'react';
import { TutoCard } from '@/components/cards/TutoCard';
import { articlesAPI } from '@/lib/api';
import { Article } from '@/types/article';

export default async function GuidesPage() {
  let tutorials: Article[] = [];
  
  try {
    const res = await articlesAPI.getAll({ zone: 'savoir' }) as { data: Article[]; meta: unknown };
    tutorials = res.data?.filter(a => a.zone === 'guides') || [];
  } catch (error) {
    console.error('Error fetching guides tutorials:', error);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">🎯 Guides Pratiques</h1>
      <p className="text-gray-400">Pas à pas concrets et efficaces</p>
      
      {tutorials.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-4xl mb-4">🎯</p>
          <p className="font-bold text-white">Aucun guide pratique</p>
          <p className="text-sm mt-1">Sois le premier à partager</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {tutorials.map((t) => (
            <TutoCard key={t.slug} {...t} />
          ))}
        </div>
      )}
    </div>
  );
}
