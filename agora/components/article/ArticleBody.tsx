"use client";

import React, { useState, useEffect } from 'react';

interface ArticleBodyProps {
  content: string;
}

export const ArticleBody: React.FC<ArticleBodyProps> = ({ content }) => {
  const [readingProgress, setReadingProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const articleElement = document.querySelector('.article-content');
      if (!articleElement) return;

      const rect = articleElement.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const articleTop = rect.top;
      const articleHeight = rect.height;

      const scrollProgress = Math.max(0, Math.min(1, (windowHeight - articleTop) / (articleHeight + windowHeight)));
      setReadingProgress(scrollProgress * 100);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial call

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="relative">
      {/* Reading Progress Bar */}
      <div className="sticky top-16 z-40 w-full h-1 bg-gray-800 mb-8">
        <div
          className="h-full bg-yellow-400 transition-all duration-300 ease-out"
          style={{ width: `${readingProgress}%` }}
        />
      </div>

      {/* Floating Reactions */}
      <div className="fixed right-8 top-1/2 -translate-y-1/2 z-30 hidden lg:flex flex-col gap-3">
        <button className="w-12 h-12 bg-emerald-500 hover:bg-emerald-400 rounded-full flex items-center justify-center text-white font-bold text-lg transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-emerald-500/30 group animate-bounce" style={{ animationDelay: '0ms' }}>
          👍
          <span className="absolute right-14 bg-gray-800 text-white px-2 py-1 rounded text-sm opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            42 likes
          </span>
        </button>
        <button className="w-12 h-12 bg-red-500 hover:bg-red-400 rounded-full flex items-center justify-center text-white font-bold text-lg transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-red-500/30 group animate-bounce" style={{ animationDelay: '200ms' }}>
          👎
          <span className="absolute right-14 bg-gray-800 text-white px-2 py-1 rounded text-sm opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            12 dislikes
          </span>
        </button>
        <button className="w-12 h-12 bg-blue-500 hover:bg-blue-400 rounded-full flex items-center justify-center text-white font-bold text-lg transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-blue-500/30 group animate-bounce" style={{ animationDelay: '400ms' }}>
          💬
          <span className="absolute right-14 bg-gray-800 text-white px-2 py-1 rounded text-sm opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            8 commentaires
          </span>
        </button>
        <button className="w-12 h-12 bg-purple-500 hover:bg-purple-400 rounded-full flex items-center justify-center text-white font-bold text-lg transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-purple-500/30 group animate-bounce" style={{ animationDelay: '600ms' }}>
          🔗
          <span className="absolute right-14 bg-gray-800 text-white px-2 py-1 rounded text-sm opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            Partager
          </span>
        </button>
      </div>

      {/* Article Content */}
      <div
        className="article-content prose dark:prose-invert max-w-none prose-headings:text-white prose-p:text-gray-300 prose-strong:text-white prose-a:text-yellow-400 hover:prose-a:text-yellow-300"
        dangerouslySetInnerHTML={{ __html: content }}
      />
    </div>
  );
};

export default ArticleBody;
