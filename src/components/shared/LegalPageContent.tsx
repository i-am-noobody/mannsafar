import { PageIntro } from "@/components/shared/PageIntro";

type LegalPageContentProps = {
  eyebrow: string;
  title: string;
  description: string;
  content: string;
};

export function LegalPageContent({
  eyebrow,
  title,
  description,
  content,
}: LegalPageContentProps) {
  const blocks = content.split(/\n{2,}/).filter(Boolean);

  return (
    <section className="page-section legal-page">
      <PageIntro eyebrow={eyebrow} title={title} description={description} />
      <div className="legal-body">
        {blocks.length === 0 ? (
          <p className="content-empty">
            This document has not been configured yet.
          </p>
        ) : (
          blocks.map((block, index) => {
            const key = `${index}-${block}`;
            return index % 2 === 0 ? (
              <h2 key={key}>{block}</h2>
            ) : (
              <p key={key}>{block}</p>
            );
          })
        )}
      </div>
    </section>
  );
}
