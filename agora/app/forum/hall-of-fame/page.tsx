import React from 'react';
import { DebatCard } from '@/components/cards/DebatCard';
import { forumAPI } from '@/lib/api';
import { Debat } from '@/types/debat';

export default async function HallOfFameForumPage() {
  let debats: Debat[] = [];
  
  try {
    const res = await forumAPI.getDebates() as { data: Debat[]; meta: unknown };
    debats = res.data?.filter(d => d.category === 'hall-of-fame') || [];
  } catch (error) {
    console.error('Error fetching hall-of-fame debates:', error);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">🏅 Hall of Fame</h1>
      <p className="text-gray-400">Les meilleurs échanges du mois</p>
      
      {debats.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-4xl mb-4">🏅</p>
          <p className="font-bold text-white">Aucun échange en hall of fame</p>
          <p className="text-sm mt-1">Crée du contenu pour être featured</p>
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
