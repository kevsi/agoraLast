'use client';
import { useState, useEffect } from 'react';
import { Article } from '@/types/article';
import { articlesAPI } from '@/lib/api';

export default function useArticles() {
  const [articles, setArticles] = useState<Article[]>([]);

  useEffect(() => {
    const fetch = async () => {
      try {
        const response = await articlesAPI.getAll();
        setArticles((response?.data || []) as Article[]);
      } catch (error) {
        console.error('Error fetching articles:', error);
        setArticles([]);
      }
    };
    fetch();
  }, []);

  return articles;
}
