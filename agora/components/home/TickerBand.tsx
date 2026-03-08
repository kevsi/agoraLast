'use client';
import React from 'react';

const items = [
  '🔔 Nouvelle version disponible',
  '🎉 Forum atteint 10k membres',
  '📢 Prochain débat : IA vs Humain',
  '⭐ Article du jour : "L\'avenir du travail"',
  '🔥 Chaos Board ouvert aux propositions',
  '📊 1500 nouveaux membres ce mois-ci',
];

export const TickerBand: React.FC = () => {
  return (
    <div className="bg-gray-900 py-3 overflow-hidden border-y border-gray-800">
      <div className="flex animate-ticker">
        {[...items, ...items].map((item, idx) => (
          <span key={idx} className="text-gray-400 text-sm font-medium whitespace-nowrap px-8">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
};

export default TickerBand;
