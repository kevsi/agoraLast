import React from 'react';
import Link from 'next/link';
import { getImageUrl, blurDataUrl } from '@/lib/imageUtils';
import { ArticleAuthor } from '@/components/ui/ArticleAuthor';

export interface ArticleCardLargeProps {
  title: string;
  slug: string;
  excerpt: string;
  image?: string;
  date?: string;
  zone?: string;
  article?: any; // Article object with author/external info
}

export const ArticleCardLarge: React.FC<ArticleCardLargeProps> = ({
  title,
  slug,
  excerpt,
  image,
  date,
  zone = 'pulse',
  article,
}) => {
  const [imageSrc, setImageSrc] = React.useState<string>(getImageUrl(image, zone));
  const [imageError, setImageError] = React.useState(false);

  const handleImageError = () => {
    if (!imageError) {
      const fallback = getImageUrl(undefined, zone);
      if (fallback !== imageSrc) {
        setImageSrc(fallback);
        setImageError(true);
      }
    }
  };

  return (
    <Link
      href={`/pulse/${slug}`}
      className="block bg-gray-800 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl hover:shadow-red-500/40 hover:translate-y-[-10px] transition-all duration-500 group data-[zone=pulse]:hover:shadow-red-500/50"
      data-zone="pulse"
    >
      <div className="relative h-64 w-full overflow-hidden bg-gray-700">
        <img
          src={imageSrc}
          alt={title}
          onError={handleImageError}
          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        <div className="absolute top-4 left-4 bg-red-500 text-white px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 group-hover:scale-110 transition-transform">
          <span className="text-lg group-hover:animate-bounce">⚡</span>
          Pulse
        </div>
      </div>
      <div className="p-8 relative">
        <h2 className="text-3xl font-black text-white mb-3 leading-tight">{title}</h2>
        {article && <div className="mb-4">{<ArticleAuthor article={article} size="md" />}</div>}
        {!article && date && <p className="text-sm text-gray-400 mb-4">{date}</p>}
        <p className="text-gray-300 text-base leading-relaxed mb-6">{excerpt}</p>
        <div className="absolute bottom-0 left-8 right-8 h-1 bg-red-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
      </div>
    </Link>
  );
};

export default ArticleCardLarge;
