import React from 'react';
import Link from 'next/link';

export interface AvisCardProps {
  title: string;
  slug: string;
  rating?: number | null; // 1-5, optional - only show stars if rating exists
  excerpt: string;
}

export const AvisCard: React.FC<AvisCardProps> = ({
  title,
  slug,
  rating,
  excerpt,
}) => {
  // Only show stars if rating is defined and between 1-5
  const hasRating = typeof rating === 'number' && rating >= 1 && rating <= 5;
  
  const stars = hasRating ? Array.from({ length: 5 }, (_, i) => (
    <span key={i} className={`transition-colors duration-300 ${i < rating! ? 'text-yellow-400 group-hover:text-yellow-300' : 'text-gray-600'}`}>
      ★
    </span>
  )) : null;

  return (
    <Link
      href={`/avis/${slug}`}
      className="block bg-gray-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-purple-500/30 hover:translate-y-[-6px] transition-all duration-500 group p-4 relative data-[zone=avis]:hover:shadow-purple-500/40"
      data-zone="avis"
    >
      <div className="absolute top-2 left-2 bg-purple-500 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1 group-hover:scale-110 transition-all duration-300">
        <span className="text-xs">💬</span>
        Avis
      </div>
      <div className="pt-8">
        <h3 className="text-lg font-bold text-white mb-2 group-hover:text-purple-400 transition-colors duration-300">{title}</h3>
        {stars && <div className="mt-1 text-sm flex gap-1 group-hover:scale-110 transition-transform duration-300">{stars}</div>}
        {!stars && hasRating === false && (
          <div className="mt-1 text-xs text-gray-500 italic">Note bientôt disponible</div>
        )}
        <p className="mt-3 text-gray-300 line-clamp-3 group-hover:text-gray-200 transition-colors">{excerpt}</p>
      </div>
      <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-purple-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left rounded-full" />
    </Link>
  );
};

export default AvisCard;
