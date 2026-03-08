import React from 'react';
import { AvisCard } from '@/components/cards/AvisCard';
import { articlesAPI } from '@/lib/api';
import { Article } from '@/types/article';

export default async function CultureAvisPage() {
  let avis: Article[] = [];
  
  try {
    const res = await articlesAPI.getAll({ zone: 'avis' }) as { data: Article[]; meta: unknown };
    avis = res.data?.filter(a => a.zone === 'culture') || [];
  } catch (error) {
    console.error('Error fetching culture avis:', error);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">🎬 Culture</h1>
      <p className="text-gray-400">Films, séries, jeux, livres</p>
      
      {avis.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-4xl mb-4">🎬</p>
          <p className="font-bold text-white">Aucun avis culturel</p>
          <p className="text-sm mt-1">Sois le premier à partager</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {avis.map((a) => (
            <AvisCard key={a.slug} {...a} rating={4} />
          ))}
        </div>
      )}
    </div>
  );
}
