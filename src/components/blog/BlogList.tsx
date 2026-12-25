import Link from "next/link";
import type { PublicArticle } from "@/types/content";
import { formatDate } from "@/utils/format-date";
import { PageIntro } from "@/components/shared/PageIntro";
import { BlogFeaturedImage } from "@/components/blog/BlogFeaturedImage";
import type { PublicPageContent } from "@prisma/client";

type BlogListProps = {
  page: PublicPageContent;
  articles: PublicArticle[];
  currentPage: number;
  totalPages: number;
};

export function BlogList({
  page,
  articles,
  currentPage,
  totalPages,
}: BlogListProps) {
  return (
    <div className="editorial-page">
      <section className="page-section journal-page">
        <PageIntro
          eyebrow={page.eyebrow}
          title={page.title}
          description={page.description}
        />
        <div className="journal-list">
          {articles.length === 0 && (
            <p className="content-empty">There are no published articles yet.</p>
          )}
          {articles.map((article, index) => (
            <article className="journal-row" key={article.slug}>
              <span className="journal-index">0{index + 1}</span>
              <div className="journal-copy">
                {article.featuredImage && (
                  <BlogFeaturedImage
                    alt={
                      article.featuredImageAlt ||
                      article.featuredImage.altText
                    }
                    className="blog-card-image"
                    src={article.featuredImage.url}
                  />
                )}
                <p className="article-meta">
                  {article.category?.name ?? ""}{" "}
                  {article.category && <span aria-hidden="true">·</span>}{" "}
                  {formatDate(article.publishedAt)}
                </p>
                <h2>
                  <Link href={`/blog/${article.slug}`}>{article.title}</Link>
                </h2>
                <p>{article.excerpt}</p>
              </div>
              <Link
                aria-label={`Read ${article.title}`}
                className="service-arrow"
                href={`/blog/${article.slug}`}
              >
                <span aria-hidden="true">↗</span>
              </Link>
            </article>
          ))}
        </div>
        {totalPages > 1 && (
          <nav aria-label="Journal pages" className="pagination">
            {currentPage > 1 && (
              <Link href={`/blog?page=${currentPage - 1}`}>Previous</Link>
            )}
            <span>
              Page {currentPage} of {totalPages}
            </span>
            {currentPage < totalPages && (
              <Link href={`/blog?page=${currentPage + 1}`}>Next</Link>
            )}
          </nav>
        )}
      </section>
    </div>
  );
}
