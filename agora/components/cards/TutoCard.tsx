import React from 'react';
import Link from 'next/link';

export interface TutoCardProps {
  title: string;
  slug: string;
  progress?: number; // 0-100
  image?: string;
}

export const TutoCard: React.FC<TutoCardProps> = ({
  title,
  slug,
  progress = 0,
  image,
}) => {
  return (
    <Link
      href={`/savoir/${slug}`}
      className="block bg-gray-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-blue-500/30 hover:translate-y-[-8px] transition-all duration-500 group data-[zone=savoir]:hover:shadow-blue-500/40"
      data-zone="savoir"
    >
      {image && (
        <div className="h-40 w-full relative overflow-hidden">
          <img src={image} alt={title} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute top-3 left-3 bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 group-hover:scale-110 transition-transform">
            <span className="text-sm group-hover:animate-bounce">📚</span>
            Savoir
          </div>
        </div>
      )}
      <div className="p-6 relative">
        <h3 className="text-xl font-black text-white mb-4 leading-tight">{title}</h3>
        <div className="h-3 w-full bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-500 transition-all duration-500 group-hover:bg-blue-400"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="absolute bottom-0 left-6 right-6 h-0.5 bg-blue-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
      </div>
    </Link>
  );
};

export default TutoCard;
