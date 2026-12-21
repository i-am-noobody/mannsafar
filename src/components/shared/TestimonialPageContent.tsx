import { PageIntro } from "@/components/shared/PageIntro";
import type { PublicTestimonial } from "@/types/content";
import type { PublicPageContent } from "@prisma/client";

type TestimonialPageContentProps = {
  page: PublicPageContent;
  testimonials: PublicTestimonial[];
};

export function TestimonialPageContent({
  page,
  testimonials,
}: TestimonialPageContentProps) {
  return (
    <div className="editorial-page">
      <section className="page-section reflections-page">
        <PageIntro
          eyebrow={page.eyebrow}
          title={page.title}
          description={page.description}
        />
        {testimonials.length === 0 ? (
          <div className="reflection-empty">
            <div>
              <h2>There are no published client reflections.</h2>
              <p>
                Reflections are shared only after clear, recorded consent.
              </p>
            </div>
          </div>
        ) : (
          <div className="reflection-list">
            {testimonials.map((testimonial) => (
              <figure className="reflection-quote" key={testimonial.id}>
                <blockquote>{testimonial.quote}</blockquote>
                <figcaption>
                  {testimonial.attribution}
                  {testimonial.service
                    ? ` · ${testimonial.service.title}`
                    : ""}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
