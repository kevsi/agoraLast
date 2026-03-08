import React from 'react';
import Link from 'next/link';
import ShareButton from '@/components/ui/ShareButton';

export interface AnnonceCardProps {
  title: string;
  id: string;
  location?: string;
  image?: string;
  sharesCount?: number;
  category?: string;
  price?: string;
}

export const AnnonceCard: React.FC<AnnonceCardProps> = ({
  title,
  id,
  location,
  image,
  sharesCount = 0,
  category,
  price,
}) => {
  return (
    <div
      className="block bg-gray-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-emerald-500/30 hover:translate-y-[-6px] transition-all duration-500 group data-[zone=place]:hover:shadow-emerald-500/40"
      data-zone="place"
    >
      <Link
        href={`/place/${id}`}
        className="block"
      >
        {image && (
          <div className="h-36 w-full relative overflow-hidden">
            <img
              src={image}
              alt={title}
              className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
            <div className="absolute top-2 left-2 bg-emerald-500 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1 group-hover:scale-110 transition-all duration-300">
              <span className="text-xs">📢</span>
              Place
            </div>
          </div>
        )}
        <div className="p-4 relative">
          <h3 className="text-lg font-bold text-white mb-1 group-hover:text-emerald-400 transition-colors duration-300">{title}</h3>
          {location && <p className="text-sm text-gray-400 group-hover:text-gray-300 transition-colors">{location}</p>}
          {price && <p className="text-sm font-semibold text-yellow-400 mt-1">{price}€</p>}
        </div>
      </Link>

      {/* Actions footer */}
      <div className="px-4 pb-3 flex items-center justify-between gap-2">
        <div />
        <ShareButton
          type="annonce"
          id={id}
          title={title}
          coverImage={image}
          sharesCount={sharesCount}
          size="sm"
          meta={{ category, price }}
        />
      </div>

      <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-emerald-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left rounded-full" />
    </div>
  );
};

export default AnnonceCard;