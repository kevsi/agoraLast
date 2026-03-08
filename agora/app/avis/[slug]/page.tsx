import React from 'react';
import type { Metadata } from 'next';
import { articlesAPI } from '@/lib/api';
import { Article } from '@/types/article';
import { notFound } from 'next/navigation';
import { RichTextRenderer } from '@/components/editor/RichTextRenderer';
import { VerdictDuPeuple } from '@/components/article/VerdictDuPeuple';
import CommentSection from '@/components/comments/CommentSection';
import AvisChoices from '@/components/avis/AvisChoices';
import ShareButton from '@/components/ui/ShareButton';

const ConfrontationWrapper = ({ articleId }: { articleId: number }) => {
  const { Confrontation } = require('@/components/article/Confrontation');
  return <Confrontation articleId={articleId} />;
};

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
      return { title: "Avis · AGORA" };
    }

    const totalVotes = (avis as any).totalVotes || avis.verdictOui || 0;
    const votes = totalVotes ? ` · ${totalVotes} votes` : "";
    const desc = `💬 Avis${votes} — ${avis.excerpt?.slice(0, 120) ?? ""}`;

    return {
      title: avis.title,
      description: desc,
      openGraph: {
        title: `💬 ${avis.title}`,
        description: `Tu es d'accord ?${votes} — ${avis.excerpt?.slice(0, 100) ?? ""}`,
        images: [
          {
            url: avis.coverImage ?? "/og/og-default-avis.svg",
            width: 1200,
            height: 630,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: `💬 ${avis.title}`,
        description: desc,
        images: [avis.coverImage ?? "/og/og-default-avis.svg"],
      },
    };
  } catch {
    return { title: "Avis · AGORA" };
  }
}

export default async function AvisDetail({ params }: Props) {
  const { slug } = await params;
  let article: Article | null = null;
  
  try {
    console.log(`[DEBUG] Fetching avis article with slug: ${slug}`);
    article = await articlesAPI.getOne(slug) as Article;
    console.log(`[DEBUG] Avis article fetched successfully:`, article);
  } catch (error) {
    console.error('[ERROR] Error fetching avis article:', error);
  }
  
  if (!article) {
    console.error(`[ERROR] Avis article not found for slug: ${slug}`);
    return notFound();
  }
  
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
            type="avis"
            id={String(article.id)}
            title={article.title}
            slug={article.slug}
            excerpt={article.excerpt}
            coverImage={article.coverImage}
            sharesCount={article.sharesCount ?? 0}
            size="md"
            meta={{ votesCount: (article as any).totalVotes || article.verdictOui || 0 }}
          />
        </div>

        <h1 className="text-4xl font-bold text-white mb-4">{article.title}</h1>

        {/* Confrontation - si activation */}
        {article.confrontationType && (
          <div className="my-6 p-6 bg-gray-900/50 rounded-xl border border-gray-800">
            <ConfrontationWrapper articleId={article.id} />
          </div>
        )}
        
        <div className="mt-8">
          <RichTextRenderer content={article.content} />
        </div>

        {/* Verdict du peuple - si question définie */}
        {article.verdictQuestion && (
          <div className="mt-12 p-6 bg-gray-900/50 rounded-xl border border-gray-800">
            <VerdictDuPeuple articleId={String(article.id)} />
          </div>
        )}

        {/* Avis Choices - si choices activées */}
        {article.hasChoices && (
          <div className="mt-12 p-6 bg-gray-900/50 rounded-xl border border-gray-800">
            <AvisChoices 
              articleId={article.id}
              question={article.choicesLabel || "Donne ton avis"}
            />
          </div>
        )}

        {/* Comments Section */}
        <div className="mt-12 p-6 bg-gray-900/50 rounded-xl border border-gray-800">
          <CommentSection 
            targetId={article.id}
            targetType="avis"
          />
        </div>
      </article>
    </div>
  );
}
