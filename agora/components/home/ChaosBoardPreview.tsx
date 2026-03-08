import React from 'react';
import Link from 'next/link';

export const ChaosBoardPreview: React.FC = () => {
  const proposals = [
    'Sujet 1 : Régulation des réseaux sociaux',
    'Sujet 2 : IA responsable',
    'Sujet 3 : Télétravail obligatoire ?',
  ];
  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <h4 className="text-sm font-semibold text-white mb-2">Chaos Board</h4>
      <ul className="text-gray-300 text-sm space-y-1">
        {proposals.map((p, idx) => (
          <li key={idx}>{p}</li>
        ))}
      </ul>
      <Link href="/forum/chaos-board" className="mt-3 inline-block text-yellow-400 text-xs hover:underline">
        Proposer un sujet →
      </Link>
    </div>
  );
};

export default ChaosBoardPreview;
