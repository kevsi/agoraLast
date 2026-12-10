'use client';
import React from 'react';
import { Info, Star } from 'lucide-react';

/**
 * Avis sur les annonces : l'API ne expose **aucun** endpoint de lecture/écriture pour ces avis
 * (vérifié : `GET /annonces/:id/reviews` = 404, aucun `@Get` dans `annonces.controller.ts`).
 * On n'envoie donc aucune requête vouée à échouer et on affiche un état explicite : un formulaire
 * qui ne peut pas enregistrer serait pire qu'une absence d'avis.
 */
export const AnnonceReviews: React.FC<{ annonceId: number }> = ({ annonceId }) => {
  return (
    <div className="mt-8 rounded-md border border-line bg-surface-1 p-6">
      <h3 className="mb-3 flex flex-wrap items-center gap-2 text-h4 font-semibold text-ink">
        Avis sur l&apos;annonce
        <Star aria-hidden="true" className="size-4 fill-current text-accent" />
      </h3>
      <p className="flex items-start gap-2 text-sm text-ink-muted">
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-ink-subtle" />
        Les avis sur les annonces ne sont pas encore disponibles (annonce n°{annonceId}).
      </p>
    </div>
  );
};

export default AnnonceReviews;
