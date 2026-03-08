'use client';
import { useState, useEffect } from 'react';
import { trendingAPI } from '@/lib/api';

export default function useTrending() {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    const fetch = async () => {
      try {
        const response = await trendingAPI.getArticles();
        setItems(((response || []) as any[]).slice(0, 3));
      } catch (error) {
        console.error('Error fetching trending:', error);
        setItems([]);
      }
    };
    fetch();
  }, []);

  return items;
}
