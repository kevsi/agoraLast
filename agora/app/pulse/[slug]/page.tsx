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
        title: `⚡ ${article.title}`,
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
        title: `⚡ ${article.title}`,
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
    console.log(`[DEBUG] Fetching article with slug: ${slug}`);
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    console.log(`[DEBUG] Using API URL: ${apiUrl}`);
    article = await articlesAPI.getOne(slug) as Article;
    console.log(`[DEBUG] Article fetched successfully:`, article);
  } catch (error) {
    console.error('[ERROR] Error fetching article:', error);
    console.error('[ERROR] Error details:', JSON.stringify(error, null, 2));
  }
  
  if (!article) {
    console.error(`[ERROR] Article not found for slug: ${slug}`);
    return notFound();
  }
  
  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <article className="prose lg:prose-xl dark:prose-invert">
        <div className="flex items-center justify-between gap-4 mb-8 pb-4 border-b border-gray-800">
          <div className="flex items-center gap-4">
            <div className="text-sm">
              <ArticleAuthor article={article} size="md" />
            </div>
            {article.reliabilityScore !== undefined && article.reliabilityScore > 0 && (
              <div className="ml-auto">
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

        <h1 className="text-4xl font-bold text-white mb-4">{article.title}</h1>

        {/* Encadré source externe */}
        {article.isExternal && article.sourceUrl && (
          <div
            style={{
              background: '#0f0f0f',
              border: '1px solid #1a1a1a',
              borderLeft: '3px solid #374151',
              borderRadius: 8,
              padding: '10px 16px',
              marginBottom: 24,
              fontSize: 13,
              color: '#6b7280',
            }}
          >
            Importé depuis{' '}
            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#9ca3af', fontWeight: 700 }}
            >
              {article.sourceName}
            </a>
          </div>
        )}

        {/* ThermoVérite - Fiabilité de l'article */}
        <div className="my-6 p-4 bg-gray-900/50 rounded-xl border border-gray-800">
          <ThermoVérite articleId={article.id} />
        </div>
        
        <div className="mt-8">
          <RichTextRenderer content={article.content} />
        </div>

        {/* Verdict du peuple - si question définie */}
        {article.verdictQuestion && (
          <div className="mt-12 p-6 bg-gray-900/50 rounded-xl border border-gray-800">
            <VerdictDuPeuple articleId={String(article.id)} />
          </div>
        )}

        {/* Comments Section */}
        <div className="mt-12 p-6 bg-gray-900/50 rounded-xl border border-gray-800">
          <CommentSection 
            targetId={article.id}
            targetType="article"
          />
        </div>
      </article>
    </div>
  );
}
