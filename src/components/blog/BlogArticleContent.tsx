import Link from "next/link";
import type { PublicArticle } from "@/types/content";
import { formatDate } from "@/utils/format-date";
import { ActionLink } from "@/components/ui/ActionLink";
import { BlogContentRenderer } from "@/components/blog/BlogContentRenderer";
import { BlogFeaturedImage } from "@/components/blog/BlogFeaturedImage";
import { readBlogContentDocument } from "@/lib/blog-content";

type BlogArticleContentProps = {
  article: PublicArticle;
  bookingEnabled: boolean;
};

export function BlogArticleContent({
  article,
  bookingEnabled,
}: BlogArticleContentProps) {
  const document = readBlogContentDocument(
    article.contentJson,
    article.content,
  );
  const imageUrls = Object.fromEntries(
    (article.inlineImages ?? []).map(({ mediaAsset }) => [
      mediaAsset.id,
      mediaAsset.url,
    ]),
  );
  const featuredImage = article.featuredImage;

  return (
    <article className="detail-page article-detail">
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/blog">Journal</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{article.title}</span>
      </nav>
      <header className="article-detail-intro">
        <p className="eyebrow">{article.category?.name ?? ""}</p>
        <h1>{article.title}</h1>
        <p className="article-detail-date">{formatDate(article.publishedAt)}</p>
        <p className="article-lede">{article.introduction}</p>
      </header>
      {featuredImage && (
        <BlogFeaturedImage
          alt={article.featuredImageAlt || featuredImage.altText}
          caption={article.featuredImageCaption || featuredImage.caption}
          className="article-featured-image"
          priority
          src={featuredImage.url}
        />
      )}
      <div className="article-body">
        <BlogContentRenderer document={document} imageUrls={imageUrls} />
        <p className="article-disclaimer">
          These reflections are for general wellbeing and are not a substitute
          for individual therapy or urgent support.
        </p>
      </div>
      <div className="article-back">
        <Link className="editorial-link" href="/blog">
          <span aria-hidden="true">←</span> Back to the journal
        </Link>
        <ActionLink
          href={bookingEnabled ? "/booking" : "/contact"}
          variant="outline"
        >
          {bookingEnabled
            ? "Explore a first conversation"
            : "Contact the practice"}
        </ActionLink>
      </div>
    </article>
  );
}
