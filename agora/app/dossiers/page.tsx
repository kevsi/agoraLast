import React from 'react';
import Link from 'next/link';
import { articlesAPI } from '@/lib/api';
import { Article } from '@/types/article';

export default async function DossiersPage() {
  let articles: Article[] = [];
  
  try {
    const res = await articlesAPI.getAll() as { data: Article[]; meta: unknown };
    articles = res.data || [];
  } catch (error) {
    console.error('Error fetching dossiers:', error);
  }

  // Group articles by category/zone to create dossiers
  const dossiers = Array.from(
    articles.reduce((acc, article) => {
      const zone = article.zone || 'autres';
      if (!acc.has(zone)) {
        acc.set(zone, { slug: zone, title: zone.charAt(0).toUpperCase() + zone.slice(1), count: 0 });
      }
      const dossier = acc.get(zone)!;
      dossier.count++;
      return acc;
    }, new Map<string, any>()).values()
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Dossiers</h1>
      <p className="text-gray-400">Collections thématiques d'articles</p>
      
      {dossiers.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-4xl mb-4">📁</p>
          <p className="font-bold text-white">Aucun dossier disponible</p>
          <p className="text-sm mt-1">Crée du contenu pour former des dossiers</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {dossiers.map((d) => (
            <Link
              key={d.slug}
              href={`/dossiers/${d.slug}`}
              className="p-6 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors border border-gray-700"
            >
              <h3 className="text-lg font-bold text-white mb-2">{d.title}</h3>
              <p className="text-sm text-gray-400">{d.count} article(s)</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
