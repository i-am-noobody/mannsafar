import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BlogArticleContent } from "@/components/blog/BlogArticleContent";
import { getPublishedArticle, getPublicSiteSettings } from "@/lib/content";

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
        openGraph: {
          type: "article",
          title: article.title,
          description: article.excerpt,
          images: article.featuredImage
            ? [
                {
                  url: article.featuredImage.url,
                  alt: article.featuredImageAlt || article.featuredImage.altText,
                },
              ]
            : [],
        },
        twitter: {
          card: article.featuredImage ? "summary_large_image" : "summary",
        },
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
  const [article, settings] = await Promise.all([
    getPublishedArticle(slug),
    getPublicSiteSettings(),
  ]);

  if (!article) {
    notFound();
  }

  return (
    <BlogArticleContent
      article={article}
      bookingEnabled={settings?.bookingEnabled ?? false}
    />
  );
}
