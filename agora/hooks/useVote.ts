'use client';
import { useState } from 'react';

export default function useVote(initial: number = 0) {
  const [count, setCount] = useState(initial);
  const up = () => setCount((c) => c + 1);
  const down = () => setCount((c) => c - 1);
  return { count, up, down };
}
