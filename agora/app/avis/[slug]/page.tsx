import React from 'react';
import type { Metadata } from 'next';
import { articlesAPI } from '@/lib/api';
import { Article } from '@/types/article';
import { notFound } from 'next/navigation';
import { RichTextRenderer } from '@/components/editor/RichTextRenderer';
import { VerdictDuPeuple } from '@/components/article/VerdictDuPeuple';
import { Confrontation } from '@/components/article/Confrontation';
import CommentSection from '@/components/comments/CommentSection';
import AvisChoices from '@/components/avis/AvisChoices';
import ShareButton from '@/components/ui/ShareButton';
import { decodeEntities } from '@/lib/utils';

/** Extrait envoye a la confrontation : on retire les balises, on garde le texte lisible. */
function plainText(html?: string | null): string {
  return decodeEntities((html ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim());
}
import { ArticleAuthor } from '@/components/ui/ArticleAuthor';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  try {
    const { slug } = await params;
    const avis = (await articlesAPI.getOne(slug)) as Article | null;

    if (!avis) {
      return { title: 'Avis · AGORA' };
    }

    const totalVotes = avis.totalVotes ?? avis.verdictOui ?? 0;
    const votes = totalVotes ? ` · ${totalVotes} votes` : '';
    const desc = `Avis${votes} — ${avis.excerpt?.slice(0, 120) ?? ''}`;

    return {
      title: avis.title,
      description: desc,
      openGraph: {
        title: avis.title,
        description: `Tu es d'accord ?${votes} — ${avis.excerpt?.slice(0, 100) ?? ''}`,
        images: [
          {
            url: avis.coverImage ?? '/og/og-default-avis.svg',
            width: 1200,
            height: 630,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title: avis.title,
        description: desc,
        images: [avis.coverImage ?? '/og/og-default-avis.svg'],
      },
    };
  } catch {
    return { title: 'Avis · AGORA' };
  }
}

export default async function AvisDetail({ params }: Props) {
  const { slug } = await params;
  let article: Article | null = null;

  try {
    article = (await articlesAPI.getOne(slug)) as Article;
  } catch (error) {
    console.error('avis : article introuvable', error);
  }

  if (!article) {
    return notFound();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <article>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
          <ArticleAuthor article={article} size="md" />
          <ShareButton
            type="avis"
            id={String(article.id)}
            title={article.title}
            slug={article.slug}
            excerpt={article.excerpt}
            coverImage={article.coverImage}
            sharesCount={article.sharesCount ?? 0}
            size="md"
            meta={{ votesCount: article.totalVotes ?? article.verdictOui ?? 0 }}
          />
        </div>

        <h1 className="text-h2 font-semibold leading-tight text-ink">{article.title}</h1>

        {article.confrontationType && (
          <div className="my-6 rounded-md border border-line bg-surface-1 p-6">
            <Confrontation left={plainText(article.excerpt)} right={plainText(article.confrontationContent2)} />
          </div>
        )}

        <div className="mt-8">
          <RichTextRenderer content={article.content} pageTitle={article.title} />
        </div>

        {article.verdictQuestion && (
          <div className="mt-12 rounded-md border border-line bg-surface-1 p-6">
            <VerdictDuPeuple articleId={String(article.id)} />
          </div>
        )}

        {article.hasChoices && (
          <div className="mt-12 rounded-md border border-line bg-surface-1 p-6">
            <AvisChoices
              articleId={article.id}
              question={article.choicesLabel || 'Donne ton avis'}
            />
          </div>
        )}

        <div className="mt-12 rounded-md border border-line bg-surface-1 p-6">
          <CommentSection targetId={article.id} targetType="avis" />
        </div>
      </article>
    </div>
  );
}
