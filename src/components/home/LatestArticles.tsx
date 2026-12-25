import Link from "next/link";
import type { PublicArticle, PublicSettings } from "@/types/content";
import { formatDate } from "@/utils/format-date";
import { BlogFeaturedImage } from "@/components/blog/BlogFeaturedImage";

type LatestArticlesProps = {
  articles: PublicArticle[];
  settings: PublicSettings;
};

export function LatestArticles({ articles, settings }: LatestArticlesProps) {
  return (
    <section className="latest-section">
      <div className="section-container">
        <div className="latest-heading">
          <div>
            <p className="eyebrow">{settings.homeArticlesBody}</p>
            <h2>{settings.homeArticlesHeading}</h2>
          </div>
          <Link className="editorial-link" href="/blog">
            Visit the journal <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <div className="latest-list">
          {articles.length === 0 && (
            <p className="content-empty">Journal notes will appear here.</p>
          )}
          {articles.map((article, index) => (
            <article className="latest-row" key={article.slug}>
              <span className="latest-index">0{index + 1}</span>
              <div>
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
                <h3>
                  <Link href={`/blog/${article.slug}`}>{article.title}</Link>
                </h3>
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
      </div>
    </section>
  );
}
