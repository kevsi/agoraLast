import React from 'react';
import type { Metadata } from 'next';
import { articlesAPI } from '@/lib/api';
import { Article } from '@/types/article';
import { notFound } from 'next/navigation';
import { RichTextRenderer } from '@/components/editor/RichTextRenderer';
import { DifficultyVote } from '@/components/article/DifficultyVote';
import CommentSection from '@/components/comments/CommentSection';
import ShareButton from '@/components/ui/ShareButton';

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
    const tuto = (await articlesAPI.getOne(slug)) as Article | null;

    if (!tuto) {
      return { title: "Tutoriel · AGORA" };
    }

    const diff = tuto.difficultyLevel ? `${tuto.difficultyLevel} · ` : "";
    const readTime = tuto.readTime ? `${tuto.readTime}` : "";
    const desc = `${diff}${readTime}${
      tuto.excerpt ? ` · ${tuto.excerpt.slice(0, 100)}` : ""
    }`;

    return {
      title: tuto.title,
      description: desc || tuto.title,
      openGraph: {
        title: `📚 ${tuto.title}`,
        description: `Tutoriel ${diff}${readTime} — ${
          tuto.excerpt?.slice(0, 100) ?? ""
        }`,
        images: [
          {
            url: tuto.coverImage ?? "/og/og-default-savoir.svg",
            width: 1200,
            height: 630,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: `📚 ${tuto.title}`,
        description: desc || tuto.title,
        images: [tuto.coverImage ?? "/og/og-default-savoir.svg"],
      },
    };
  } catch {
    return { title: "Tutoriel · AGORA" };
  }
}

export default async function TutoDetail({ params }: Props) {
  const { slug } = await params;
  let article: Article | null = null;
  
  try {
    console.log(`[DEBUG] Fetching tutorial article with slug: ${slug}`);
    article = await articlesAPI.getOne(slug) as Article;
    console.log(`[DEBUG] Tutorial article fetched successfully:`, article);
  } catch (error) {
    console.error('[ERROR] Error fetching tutorial article:', error);
  }
  
  if (!article) {
    console.error(`[ERROR] Tutorial article not found for slug: ${slug}`);
    return notFound();
  }
  
  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <article className="prose lg:prose-xl dark:prose-invert">
        <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-800">
          <div className="flex items-center gap-3 text-sm text-gray-500">
            <span>{new Date(article.createdAt).toLocaleDateString('fr-FR')}</span>
            {article.readTime && <><span>•</span><span>{article.readTime} min</span></>}
          </div>
          <ShareButton
            type="tuto"
            id={String(article.id)}
            title={article.title}
            slug={article.slug}
            excerpt={article.excerpt}
            coverImage={article.coverImage}
            sharesCount={article.sharesCount ?? 0}
            size="sm"
          />
        </div>

        <h1 className="text-3xl font-bold text-white mb-6">{article.title}</h1>

        {/* Difficulty Vote - Niveau de difficulté */}
        <div className="mb-6">
          <DifficultyVote articleId={String(article.id)} />
        </div>

        <div className="mt-8">
          <RichTextRenderer content={article.content} />
        </div>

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
