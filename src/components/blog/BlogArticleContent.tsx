import Link from "next/link";
import type { PublicArticle } from "@/types/content";
import { formatDate } from "@/utils/format-date";
import { ActionLink } from "@/components/ui/ActionLink";

type BlogArticleContentProps = {
  article: PublicArticle;
};

export function BlogArticleContent({ article }: BlogArticleContentProps) {
  const sections = article.content
    .split(/\n{2,}/)
    .filter(Boolean)
    .map((section) => {
      const [heading, ...paragraphLines] = section.split("\n");
      return {
        heading,
        paragraph: paragraphLines.join(" ").trim(),
      };
    });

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
      <div className="article-body">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraph && <p>{section.paragraph}</p>}
          </section>
        ))}
        <p className="article-disclaimer">
          These reflections are for general wellbeing and are not a substitute
          for individual therapy or urgent support.
        </p>
      </div>
      <div className="article-back">
        <Link className="editorial-link" href="/blog">
          <span aria-hidden="true">←</span> Back to the journal
        </Link>
        <ActionLink href="/booking" variant="outline">
          Explore a first conversation
        </ActionLink>
      </div>
    </article>
  );
}
