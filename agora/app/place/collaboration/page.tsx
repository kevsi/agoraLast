import React from 'react';
import { AnnonceCard } from '@/components/cards/AnnonceCard';
import { annoncesAPI } from '@/lib/api';
import { Annonce } from '@/types/annonce';

export default async function CollaborationPage() {
  let annonces: Annonce[] = [];
  
  try {
    const res = await annoncesAPI.getAll() as { data: Annonce[]; meta: unknown };
    annonces = res.data?.filter(a => a.category === 'collaboration') || [];
  } catch (error) {
    console.error('Error fetching collaboration annonces:', error);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">🤝 Collaboration</h1>
      <p className="text-gray-400">Projets et partenariats</p>
      
      {annonces.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-4xl mb-4">🤝</p>
          <p className="font-bold text-white">Aucune annonce de collaboration</p>
          <p className="text-sm mt-1">Sois le premier à publier</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {annonces.map((a) => (
            <AnnonceCard key={a.id} {...a} id={a.id.toString()} />
          ))}
        </div>
      )}
    </div>
  );
}
