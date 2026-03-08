import React from 'react';
import TrendingWidget from '../sidebar/TrendingWidget';
import AdWidget from '../sidebar/AdWidget';
import NewsletterWidget from '../sidebar/NewslestterWidget';
import TagsWidget from '../sidebar/TagsWidget';

export const Sidebar: React.FC = () => {
  return (
    <aside className="w-full max-w-xs hidden lg:block">
      <div className="sticky top-20 space-y-6">
        <TrendingWidget />
        <AdWidget />
        <NewsletterWidget />
        <TagsWidget />
      </div>
    </aside>
  );
};

export default Sidebar;
