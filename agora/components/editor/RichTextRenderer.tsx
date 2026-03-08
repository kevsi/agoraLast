interface RichTextRendererProps {
  content: string;
  className?: string;
}

/**
 * Composant serveur pour afficher le contenu HTML riche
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
    />
  );
}
