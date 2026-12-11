'use client';

import React from 'react';

interface RichTextRendererProps {
  content: string;
  className?: string;
}

/**
 * Les contenus importés (flux externes) arrivent avec leurs styles inline :
 * `color:#666`, `margin-bottom:1em`, `text-align:center`… Ils écrasent le thème
 * sombre (texte gris illisible) et cassent le rythme des paragraphes.
 * On retire donc l'attribut `style` : le design system est la seule source de vérité
 * typographique. Le traitement est une simple transformation de chaîne, identique
 * côté serveur et côté client, donc sans décalage d'hydratation.
 */
function withoutInlineStyles(html: string): string {
  return html.replace(/\sstyle=(?:"[^"]*"|'[^']*')/gi, '');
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
      dangerouslySetInnerHTML={{ __html: withoutInlineStyles(content) }}
      suppressHydrationWarning
    />
  );
}
