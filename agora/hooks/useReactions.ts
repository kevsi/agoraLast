'use client';
import { useState } from 'react';

export default function useReactions(initial: Record<string, number> = {}) {
  const [reactions, setReactions] = useState<Record<string, number>>(initial);
  const react = (emoji: string) => {
    setReactions((prev) => ({ ...prev, [emoji]: (prev[emoji] || 0) + 1 }));
  };
  return { reactions, react };
}
