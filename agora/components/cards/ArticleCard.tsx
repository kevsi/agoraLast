import React from 'react';
import Link from 'next/link';
import { getImageUrl, blurDataUrl } from '@/lib/imageUtils';
import ShareButton from '@/components/ui/ShareButton';
import { ArticleAuthor } from '@/components/ui/ArticleAuthor';

export interface ArticleCardProps {
  title: string;
  slug: string;
  excerpt: string;
  coverImage?: string;
  createdAt?: string;
  reactions?: Record<string, number>;
  zone?: string;
  id?: string | number;
  sharesCount?: number;
  article?: any; // Article object with author/external info
}

export const ArticleCard: React.FC<ArticleCardProps> = ({
  title,
  slug,
  excerpt,
  coverImage,
  createdAt,
  reactions = {},
  zone = 'pulse',
  id,
  sharesCount = 0,
  article,
}) => {
  const [imageSrc, setImageSrc] = React.useState<string>(getImageUrl(coverImage, zone));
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
      <div
        className="block bg-gray-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-red-500/30 hover:translate-y-[-8px] transition-all duration-500 group data-[zone=pulse]:hover:shadow-red-500/40 min-h-[400px]"
        data-zone="pulse"
      >
      <Link
        href={`/pulse/${slug}`}
        className="block"
      >
        <div className="h-48 w-full relative overflow-hidden bg-gray-700">
          <img
            src={imageSrc}
            alt={title}
            onError={handleImageError}
            className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-700"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute top-3 left-3 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 group-hover:scale-110 transition-all duration-300 group-hover:animate-pulse">
            <span className="text-sm group-hover:animate-bounce">⚡</span>
            Pulse
          </div>
        </div>
        <div className="p-6 relative">
          <h3 className="text-xl font-black text-white mb-2 leading-tight group-hover:text-red-400 transition-colors duration-300">{title}</h3>
          {article && <div className="mb-3">{<ArticleAuthor article={article} size="sm" />}</div>}
          {!article && createdAt && <p className="text-xs text-gray-400 mb-3 group-hover:text-gray-300 transition-colors">{new Date(createdAt).toLocaleDateString()}</p>}
          <p className="text-gray-300 text-sm line-clamp-3 leading-relaxed mb-4 group-hover:text-gray-200 transition-colors">{excerpt}</p>
        </div>
      </Link>

      {/* Actions footer */}
      <div className="px-6 pb-4 flex items-center justify-between gap-2">
        {Object.keys(reactions).length > 0 && (
          <div className="flex space-x-3 text-sm">
            {Object.entries(reactions).map(([emoji, count]) => (
              <span key={emoji} className="inline-flex items-center hover:scale-125 transition-all duration-200 cursor-pointer group/reaction">
                <span className="group-hover/reaction:animate-bounce">{emoji}</span>
                <span className="ml-1 font-semibold group-hover/reaction:text-red-400 transition-colors">{count}</span>
              </span>
            ))}
          </div>
        )}
        {id && (
          <ShareButton
            type="article"
            id={String(id)}
            title={title}
            slug={slug}
            excerpt={excerpt}
            coverImage={coverImage}
            sharesCount={sharesCount}
            size="sm"
          />
        )}
      </div>

      <div className="absolute bottom-0 left-6 right-6 h-0.5 bg-red-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left rounded-full" />
    </div>
  );
};

export default ArticleCard;
