import React from 'react';
import Link from 'next/link';

const tags = ['React', 'Next.js', 'Tailwind', 'UX', 'Design', 'Débat'];

export const TagsWidget: React.FC = () => {
  return (
    <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 mb-6 border border-white/10 relative overflow-hidden group hover:border-purple-400/30 transition-all duration-500">
      <div className="absolute top-3 right-3 text-xs bg-gray-700/80 backdrop-blur-sm text-gray-300 px-2 py-1 rounded-full border border-white/20">
        Tags
      </div>
      <div className="pt-4">
        <h4 className="text-lg font-black text-white mb-4 flex items-center gap-2">
          <span className="text-xl">🏷️</span>
          Explorer par tags
        </h4>
        <div className="flex flex-wrap gap-3">
          {tags.map((tag, idx) => (
            <Link
              key={tag}
              href={`/recherche?page=1&tag=${encodeURIComponent(tag)}`}
              className="text-sm bg-gradient-to-r from-purple-500/20 to-blue-500/20 text-gray-200 px-4 py-2 rounded-full border border-purple-500/30 hover:border-purple-400 hover:from-purple-400/30 hover:to-blue-400/30 hover:text-white transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/20"
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              #{tag}
            </Link>
          ))}
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-400/0 via-purple-400/50 to-purple-400/0 scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
    </div>
  );
};

export default TagsWidget;
