import React from 'react';
import type { Metadata } from 'next';
import { articlesAPI } from '@/lib/api';
import { Article } from '@/types/article';
import { notFound } from 'next/navigation';
import { RichTextRenderer } from '@/components/editor/RichTextRenderer';
import { DifficultyVote } from '@/components/article/DifficultyVote';
import { ProgressBar } from '@/components/article/ProgressBar';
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
  
  // Calculate mock progress based on content length
  const progress = Math.min(100, Math.floor(article.content.length / 50));
  
  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <article className="prose lg:prose-xl dark:prose-invert">
        <div className="flex items-center justify-between gap-4 mb-8 pb-4 border-b border-gray-800">
          <div className="flex items-center gap-4 text-sm text-gray-400">
            <span>Par utilisateur #{article.authorId}</span>
            <span>•</span>
            <span>{new Date(article.createdAt).toLocaleDateString('fr-FR')}</span>
          </div>
          <ShareButton
            type="tuto"
            id={String(article.id)}
            title={article.title}
            slug={article.slug}
            excerpt={article.excerpt}
            coverImage={article.coverImage}
            sharesCount={article.sharesCount ?? 0}
            size="md"
            meta={{ difficulty: article.difficultyLevel || undefined, readTime: article.readTime ? String(article.readTime) : undefined }}
          />
        </div>

        <h1 className="text-4xl font-bold text-white mb-4">{article.title}</h1>

        {/* Difficulty Vote - Niveau de difficulté */}
        <div className="my-6 p-4 bg-gray-900/50 rounded-xl border border-gray-800">
          <DifficultyVote articleId={String(article.id)} />
        </div>

        {/* Progress Bar */}
        <div className="my-6">
          <div className="flex justify-between text-sm text-gray-400 mb-2">
            <span>Progression du tuto</span>
            <span>{progress}%</span>
          </div>
          <ProgressBar progress={progress} />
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
