'use client';
import React, { useState } from 'react';

export const NewsletterWidget: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubscribed(true);
    setEmail('');
    setTimeout(() => setSubscribed(false), 3000);
  };

  return (
    <div className="bg-gradient-to-br from-blue-500/5 to-purple-500/5 backdrop-blur-sm rounded-2xl p-6 border border-blue-500/20 relative overflow-hidden">
      <h4 className="text-lg font-black text-white mb-3 flex items-center gap-2">
        <span className="text-2xl">📧</span>
        Newsletter
      </h4>
      <p className="text-gray-400 text-sm leading-relaxed mb-4">
        Les meilleures actualités et tutoriels chaque semaine.
      </p>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="email"
          placeholder="Votre email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full bg-gray-700/30 border border-gray-600 rounded-lg px-4 py-2 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/50 transition-colors"
          aria-label="Email pour la newsletter"
        />
        <button
          type="submit"
          className="w-full bg-blue-500 hover:bg-blue-400 text-white font-bold text-sm px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-gray-900 transition-all"
        >
          {subscribed ? '✓ Inscrit' : 'S\'inscrire →'}
        </button>
      </form>
    </div>
  );
};

export default NewsletterWidget;
