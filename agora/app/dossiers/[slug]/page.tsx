import React from 'react';
import type { Metadata } from 'next';
import { FolderOpen } from 'lucide-react';
import { ArticleCard } from '@/components/cards/ArticleCard';
import { articlesAPI } from '@/lib/api';
import { Article } from '@/types/article';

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
    const res = (await articlesAPI.getAll({ zone: slug })) as {
      data: Article[];
      meta: unknown;
    };
    const articles = res.data || [];

    const count = articles.length
      ? `${articles.length} articles · `
      : "";
    const description = `${count}Découvre tous les contenus sur ${slug}`;

    return {
      title: `Dossier : ${slug.charAt(0).toUpperCase() + slug.slice(1)}`,
      description: description,
      openGraph: {
        title: ` ${slug.charAt(0).toUpperCase() + slug.slice(1)}`,
        description: description,
        images: [
          {
            url: "/og/og-default.svg",
            width: 1200,
            height: 630,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: ` ${slug.charAt(0).toUpperCase() + slug.slice(1)}`,
        description: description,
        images: ["/og/og-default.svg"],
      },
    };
  } catch {
    return { title: "Dossier · AGORA" };
  }
}

export default async function DossierDetail({ params }: Props) {
  const { slug } = await params;
  let articles: Article[] = [];
  
  try {
    const res = await articlesAPI.getAll({ zone: slug }) as { data: Article[]; meta: unknown };
    articles = res.data || [];
  } catch (error) {
    console.error('Error fetching dossier articles:', error);
  }

  const title = slug.charAt(0).toUpperCase() + slug.slice(1);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-h1 font-semibold leading-[1.1] text-ink">Dossier {title}</h1>
        <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">Tous les articles sur {slug}</p>
      </header>

      {articles.length === 0 ? (
        <div className="rounded-md border border-dashed border-line py-20 text-center">
          <FolderOpen aria-hidden="true" className="mx-auto size-8 text-ink-subtle" />
          <h2 className="mt-4 text-h4 font-semibold text-ink">Aucun article dans ce dossier</h2>
          <p className="mt-1 text-sm text-ink-muted">Sois le premier à contribuer</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {articles.map((a) => (
            <ArticleCard 
              key={a.id} 
              title={a.title}
              slug={a.slug}
              excerpt={a.excerpt || ''}
              coverImage={a.coverImage}
              createdAt={a.createdAt}
            />
          ))}
        </div>
      )}
    </div>
  );
}
