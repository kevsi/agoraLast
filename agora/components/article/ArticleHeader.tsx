import React from 'react';

interface ArticleHeaderProps {
  title: string;
  author: string;
  date: string;
}

export const ArticleHeader: React.FC<ArticleHeaderProps> = ({ title, author, date }) => (
  <header className="mb-6">
    <h1 className="text-3xl font-bold">{title}</h1>
    <p className="text-sm text-gray-400">
      {date} — {author}
    </p>
  </header>
);

export default ArticleHeader;
