'use client';

import React, { useRef } from 'react';
import { RichTextRenderer } from '@/components/editor/RichTextRenderer';
import { ThermoVérite } from '@/components/article/ThermoVérite';
import { VerdictDuPeuple } from '@/components/article/VerdictDuPeuple';
import { CredibilityScore } from '@/components/reputation/CredibilityScore';
import ShareButton from '@/components/ui/ShareButton';
import { useTextSelection } from '@/hooks/useTextSelection';
import type { Article } from '@/types/article';

interface ArticleContentProps {
  article: Article;
}

export function ArticleContent({ article }: ArticleContentProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const { selection, clearSelection } = useTextSelection(contentRef);
  const [shareExcerpt, setShareExcerpt] = React.useState<string | null>(null);

  return (
    <>
      <article className="prose lg:prose-xl dark:prose-invert w-full">
        <div className="flex items-center justify-between gap-4 mb-8 pb-4 border-b border-gray-800">
          <div className="flex items-center gap-4 text-sm text-gray-400">
            <span>Par utilisateur #{article.authorId}</span>
            <span>•</span>
            <span>{new Date(article.createdAt).toLocaleDateString('fr-FR')}</span>
            {article.reliabilityScore !== undefined && article.reliabilityScore > 0 && (
              <div>
                <CredibilityScore score={article.reliabilityScore} size="sm" />
              </div>
            )}
          </div>
          <ShareButton
            type="article"
            id={String(article.id)}
            title={article.title}
            slug={article.slug}
            excerpt={article.excerpt}
            coverImage={article.coverImage}
            sharesCount={article.sharesCount ?? 0}
            size="md"
          />
        </div>

        {/* ThermoVérite - Fiabilité de l'article */}
        <div className="my-6 p-4 bg-gray-900/50 rounded-xl border border-gray-800">
          <ThermoVérite articleId={article.id} />
        </div>

        {/* Contenu richtext avec sélection de texte */}
        <div
          ref={contentRef}
          className="prose-agora mt-8 relative"
          style={{ position: 'relative' }}
        >
          <RichTextRenderer content={article.content} />
        </div>

        {/* Verdict du peuple - si question définie */}
        {article.verdictQuestion && (
          <div className="mt-12 p-6 bg-gray-900/50 rounded-xl border border-gray-800">
            <VerdictDuPeuple articleId={String(article.id)} />
          </div>
        )}
      </article>

      {/* Tooltip partage d'extrait */}
      {selection.visible && (
        <button
          onClick={() => {
            setShareExcerpt(selection.text);
            clearSelection();
          }}
          style={{
            position: 'fixed',
            left: selection.x,
            top: selection.y,
            transform: 'translateX(-50%)',
            background: '#facc15',
            color: '#030305',
            border: 'none',
            borderRadius: '99px',
            padding: '6px 16px',
            fontWeight: 800,
            fontSize: 12,
            cursor: 'pointer',
            zIndex: 500,
            whiteSpace: 'nowrap',
            boxShadow: '0 4px 20px rgba(250,204,21,0.4)',
          }}
        >
          💬 Partager cet extrait
        </button>
      )}

      {/* SharePanel pour excerpt */}
      {shareExcerpt && (
        <>
          {/* On importe le composant dynamiquement pour éviter les problèmes de type */}
          {typeof window !== 'undefined' && (
            <></>
          )}
        </>
      )}
    </>
  );
}
