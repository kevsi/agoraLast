'use client';

import React from 'react';

interface RichTextRendererProps {
  content: string;
  className?: string;
  /** Titre affiché par la page : un contenu importé qui le répète est nettoyé. */
  pageTitle?: string;
}

/** Longueur de texte au-delà de laquelle un paragraphe importé est scindé (≈ 4 lignes à 19 px). */
const PARAGRAPH_TARGET = 420;
/** En dessous de cette longueur, on n'ouvre pas de nouveau paragraphe (évite les fragments). */
const PARAGRAPH_MIN = 200;
/** Balises auto-fermantes : elles ne comptent pas dans la pile des éléments ouverts. */
const VOID_TAGS = new Set(['img', 'br', 'hr', 'input', 'source', 'track', 'wbr']);

/**
 * Les contenus importés (flux externes) arrivent avec leurs styles inline :
 * `color:#666`, `margin-bottom:1em`, `text-align:center`… Ils écrasent le thème
 * sombre (texte gris illisible) et cassent le rythme des paragraphes.
 * On retire donc l'attribut `style` : le design system est la seule source de vérité
 * typographique.
 */
function withoutInlineStyles(html: string): string {
  return html.replace(/\sstyle=(?:"[^"]*"|'[^']*')/gi, '');
}

/** Fin de phrase suivi d'une majuscule ou d'un guillemet ouvrant, hors abréviation d'une lettre. */
const SENTENCE_BREAK = /(?<=[A-Za-zÀ-ÿ]{2}[.!?…]["»”’)\]]*)\s+(?=[A-ZÀ-Þ«"“])/u;

/**
 * Coupe un paragraphe trop long aux fins de phrase, sans jamais casser une balise :
 * les sauts sont posés à la frontière des nœuds de texte et uniquement lorsque tous
 * les éléments en ligne ouverts (`<a>`, `<strong>`…) sont refermés.
 */
function splitInnerHtml(inner: string): string[] {
  const tokens = inner.split(/(<[^>]+>)/g).filter((t) => t !== '');
  const openTags: string[] = [];
  const blocks: string[] = [];
  let buffer = '';
  let chars = 0;

  const flush = () => {
    if (buffer.trim()) blocks.push(buffer.trim());
    buffer = '';
    chars = 0;
  };

  for (const token of tokens) {
    if (token.startsWith('<')) {
      const closing = /^<\s*\//.test(token);
      const name = (token.match(/^<\s*\/?\s*([a-zA-Z0-9]+)/)?.[1] ?? '').toLowerCase();
      if (closing) {
        if (openTags[openTags.length - 1] === name) openTags.pop();
      } else if (name && !VOID_TAGS.has(name) && !token.endsWith('/>')) {
        openTags.push(name);
      }
      buffer += token;
      continue;
    }

    const sentences = token.split(SENTENCE_BREAK);
    for (let i = 0; i < sentences.length; i += 1) {
      const sentence = sentences[i];
      if (i > 0) {
        // La frontière retire le blanc qui suivait la ponctuation : on le restitue.
        if (openTags.length === 0 && chars >= PARAGRAPH_MIN) flush();
        else buffer += ' ';
      }
      buffer += sentence;
      chars += sentence.trim().length;
    }
  }

  flush();
  return blocks.length > 0 ? blocks : [inner];
}

function withReadableParagraphs(html: string): string {
  return html.replace(/(<p(?:\s[^>]*)?>)([\s\S]*?)(<\/p>)/gi, (match, open, inner, close) => {
    const plain = inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (plain.length <= PARAGRAPH_TARGET) return match;

    const blocks = splitInnerHtml(inner);
    if (blocks.length <= 1) return match;
    return blocks.map((block) => `${open}${block}${close}`).join('');
  });
}

/** Texte comparable : sans balises, espaces normalisés, guillemets et accents réduits. */
function comparableText(value: string): string {
  return value
    .replace(/<[^>]+>/g, ' ')
    .replace(/[\u2018\u2019\u201c\u201d«»]/g, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * Les flux importés répètent le titre de l'article en tête de contenu : la page
 * l'affiche déjà, un second titre identique casse la lecture et la hiérarchie.
 */
function withoutDuplicateTitle(html: string, pageTitle?: string): string {
  if (!pageTitle) return html;
  const target = comparableText(pageTitle);
  if (!target) return html;

  return html.replace(/(<h([12])(?:\s[^>]*)?>)([\s\S]*?)(<\/h\2>)/gi, (match, open, _level, inner, close) => {
    return comparableText(inner) === target ? '' : match;
  });
}

/**
 * Composant pour afficher le contenu HTML riche avec support des vidéos
 * Utilisé pour afficher les articles, annonces et débats
 */
export function RichTextRenderer({ content, className = '', pageTitle }: RichTextRendererProps) {
  if (!content) {
    return null;
  }

  const html = withReadableParagraphs(withoutInlineStyles(withoutDuplicateTitle(content, pageTitle)));

  return (
    <div
      className={`prose-agora ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
      suppressHydrationWarning
    />
  );
}
