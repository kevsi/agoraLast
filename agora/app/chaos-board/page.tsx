import React from 'react';
import { DebatCard } from '@/components/cards/DebatCard';
import { forumAPI } from '@/lib/api';
import { Debat } from '@/types/debat';

export default async function ChaosBoardPage() {
  let debats: Debat[] = [];
  
  try {
    const res = await forumAPI.getDebates() as { data: Debat[]; meta: unknown };
    debats = res.data?.filter(d => d.category === 'chaos-board') || [];
  } catch (error) {
    console.error('Error fetching chaos-board debates:', error);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">🌀 Chaos Board</h1>
      <p className="text-gray-400">Votez pour le sujet que vous voulez voir traité cette semaine</p>
      
      {debats.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-4xl mb-4">💡</p>
          <p className="font-bold text-white">Aucun sujet proposé</p>
          <p className="text-sm mt-1">Propose ton premier sujet</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {debats.map((d) => (
            <DebatCard key={d.id} {...d} />
          ))}
        </div>
      )}
    </div>
  );
}
