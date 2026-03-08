'use client';
import React, { useState } from 'react';
import DebatArgument from './DebatArgument';
import DebatVote from './DebatVote';

export const ArenaDebat: React.FC = () => {
  const [args] = useState([
    { author: 'Alice', text: 'Je pense que...' },
    { author: 'Bob', text: "Je ne suis pas d'accord parce que..." },
  ]);

  return (
    <div>
      <h3 className="text-xl font-bold text-white mb-4">Arène du débat</h3>
      <DebatVote />
      <div className="mt-6">
        {args.map((a, idx) => (
          <DebatArgument key={idx} {...a} />
        ))}
      </div>
    </div>
  );
};

export default ArenaDebat;
