import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/card';

export const ChaosBoardPreview: React.FC = () => {
  const proposals = [
    'Sujet 1 : Régulation des réseaux sociaux',
    'Sujet 2 : IA responsable',
    'Sujet 3 : Télétravail obligatoire ?',
  ];
  return (
    <Card className="p-4">
      <h4 className="mb-2 text-sm font-semibold text-ink">Chaos Board</h4>
      <ul className="space-y-1 text-sm text-ink-muted">
        {proposals.map((p, idx) => (
          <li key={idx}>{p}</li>
        ))}
      </ul>
      <Link
        href="/forum/chaos-board"
        className="mt-3 inline-flex items-center gap-1.5 text-xs text-accent transition-colors duration-150 hover:underline"
      >
        Proposer un sujet
        <ArrowRight aria-hidden="true" className="size-3.5" />
      </Link>
    </Card>
  );
};

export default ChaosBoardPreview;
