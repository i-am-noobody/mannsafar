import type { PublicFaq, PublicSettings } from "@/types/content";

type FrequentlyAskedQuestionsProps = {
  faqs: PublicFaq[];
  settings: PublicSettings;
};

export function FrequentlyAskedQuestions({
  faqs,
  settings,
}: FrequentlyAskedQuestionsProps) {
  return (
    <section className="faq-section">
      <div className="section-container faq-layout">
        <header>
          <p className="eyebrow">Before we begin</p>
          <h2>{settings.homeFaqHeading}</h2>
          <p>{settings.homeFaqBody}</p>
        </header>
        <div className="faq-list">
          {faqs.map((faq) => (
            <details className="faq-item" key={faq.id}>
              <summary>
                <span>{faq.question}</span>
                <span aria-hidden="true" className="faq-symbol" />
              </summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
