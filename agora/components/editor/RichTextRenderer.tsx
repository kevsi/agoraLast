'use client';

import React from 'react';

interface RichTextRendererProps {
  content: string;
  className?: string;
}

/**
 * Composant pour afficher le contenu HTML riche avec support des vidéos
 * Utilisé pour afficher les articles, annonces et débats
 */
export function RichTextRenderer({ content, className = '' }: RichTextRendererProps) {
  if (!content) {
    return null;
  }

  return (
    <div 
      className={`prose-agora ${className}`}
      dangerouslySetInnerHTML={{ __html: content }}
      suppressHydrationWarning
    />
  );
}
