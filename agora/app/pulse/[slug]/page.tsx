import React from 'react';
import type { Metadata } from 'next';
import { articlesAPI } from '@/lib/api';
import { Article } from '@/types/article';
import { notFound } from 'next/navigation';
import { RichTextRenderer } from '@/components/editor/RichTextRenderer';
import { ThermoVérite } from '@/components/article/ThermoVérite';
import { VerdictDuPeuple } from '@/components/article/VerdictDuPeuple';
import { CredibilityScore } from '@/components/reputation/CredibilityScore';
import CommentSection from '@/components/comments/CommentSection';
import ShareButton from '@/components/ui/ShareButton';
import { ArticleAuthor } from '@/components/ui/ArticleAuthor';
import { Card } from '@/components/ui/card';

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
    const article = (await articlesAPI.getOne(slug)) as Article | null;

    if (!article) {
      return { title: "Article · AGORA" };
    }

    return {
      title: article.title,
      description: article.excerpt?.slice(0, 155) ?? article.title,
      openGraph: {
        title: ` ${article.title}`,
        description: article.excerpt?.slice(0, 155) ?? "",
        type: "article",
        publishedTime: article.createdAt,
        authors: ["AGORA"],
        images: [
          {
            url: article.coverImage ?? "/og/og-default-pulse.svg",
            width: 1200,
            height: 630,
            alt: article.title,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: ` ${article.title}`,
        description: article.excerpt?.slice(0, 155) ?? "",
        images: [article.coverImage ?? "/og/og-default-pulse.svg"],
      },
    };
  } catch {
    return { title: "Article · AGORA" };
  }
}

export default async function ArticleDetail({ params }: Props) {
  const { slug } = await params;
  let article: Article | null = null;

  try {
    article = await articlesAPI.getOne(slug) as Article;
  } catch (error) {
    // Le message d'erreur reste visible côté serveur : le lecteur, lui, voit un 404.
    console.error(`[article] échec du chargement de « ${slug} » :`, error);
  }

  if (!article) {
    return notFound();
  }
  
  return (
    <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
      <article>
        {/* Barre d'identification : qui parle, quelle fiabilité, partage */}
        <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-b border-line pb-5">
          <div className="flex items-center gap-4">
            <ArticleAuthor article={article} size="md" />
            {article.reliabilityScore !== undefined && article.reliabilityScore > 0 && (
              <CredibilityScore score={article.reliabilityScore} size="sm" />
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
        </header>

        <h1 className="mt-8 text-h1 font-semibold leading-[1.08] text-ink text-balance">{article.title}</h1>

        {article.excerpt ? (
          <p className="mt-5 text-xl leading-[1.5] text-ink">{article.excerpt}</p>
        ) : null}

        {/* Provenance : l'article vient d'un média tiers, on le dit sans le cacher */}
        {article.isExternal && article.sourceUrl ? (
          <p className="mt-6 rounded-md border border-line bg-surface-2 px-4 py-3 text-sm text-ink-subtle">
            Importé depuis{' '}
            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-accent hover:underline"
            >
              {article.sourceName}
            </a>
          </p>
        ) : null}

        <div className="mt-10">
          <RichTextRenderer content={article.content} pageTitle={article.title} />
        </div>

        {/* ThermoVérite — la fiabilité se juge après lecture, pas avant */}
        <Card className="mt-12 p-6">
          <ThermoVérite articleId={article.id} />
        </Card>

        {/* Verdict du peuple — si question définie */}
        {article.verdictQuestion ? (
          <Card className="mt-6 p-6">
            <VerdictDuPeuple articleId={String(article.id)} />
          </Card>
        ) : null}

        {/* Commentaires */}
        <Card className="mt-6 p-6">
          <CommentSection targetId={article.id} targetType="article" />
        </Card>
      </article>
    </div>
  );
}
