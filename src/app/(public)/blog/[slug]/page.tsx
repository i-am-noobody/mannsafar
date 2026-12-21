import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BlogArticleContent } from "@/components/blog/BlogArticleContent";
import { getPublishedArticle } from "@/lib/content";

type ArticlePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);

  return article
    ? {
        title: article.title,
        description: article.excerpt,
      }
    : { title: "Article not found" };
}

export default function BlogArticlePage({ params }: ArticlePageProps) {
  return (
    <Suspense fallback={<p className="content-loading">Loading article…</p>}>
      <BlogArticlePageContent params={params} />
    </Suspense>
  );
}

async function BlogArticlePageContent({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);

  if (!article) {
    notFound();
  }

  return <BlogArticleContent article={article} />;
}
