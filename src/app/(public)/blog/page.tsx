import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BlogList } from "@/components/blog/BlogList";
import { getPublicPage, getPublishedArticles } from "@/lib/content";

export const metadata: Metadata = {
  title: "Journal",
  description:
    "Gentle reflections on emotional wellbeing, self-understanding, and everyday life.",
};

type BlogPageProps = {
  searchParams: Promise<{ page?: string }>;
};

export default function BlogPage({ searchParams }: BlogPageProps) {
  return (
    <Suspense fallback={<p className="content-loading">Loading the journal…</p>}>
      <BlogPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function BlogPageContent({ searchParams }: BlogPageProps) {
  const query = await searchParams;
  const requestedPage = Number(query.page ?? "1");
  const currentPage =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;
  const [page, articles] = await Promise.all([
    getPublicPage("blog"),
    getPublishedArticles(currentPage),
  ]);

  if (!page) {
    notFound();
  }

  return (
    <BlogList
      articles={articles.items}
      currentPage={articles.page}
      page={page}
      totalPages={articles.pages}
    />
  );
}
