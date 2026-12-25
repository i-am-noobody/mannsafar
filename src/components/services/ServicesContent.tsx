import Link from "next/link";
import { PageIntro } from "@/components/shared/PageIntro";
import { ActionLink } from "@/components/ui/ActionLink";
import type { PublicService } from "@/types/content";
import type { PublicPageContent } from "@prisma/client";

type ServicesContentProps = {
  bookingEnabled: boolean;
  page: PublicPageContent;
  services: PublicService[];
};

export function ServicesContent({
  bookingEnabled,
  page,
  services,
}: ServicesContentProps) {
  return (
    <div className="editorial-page">
      <section className="page-section services-page">
        <PageIntro
          eyebrow={page.eyebrow}
          title={page.title}
          description={page.description}
        />
        <div className="service-list service-list-page">
          {services.length === 0 && (
            <p className="content-empty">
              Service information is being prepared.
            </p>
          )}
          {services.map((service, index) => (
            <article className="service-row" key={service.slug}>
              <span className="service-number">0{index + 1}</span>
              <div>
                <h2>
                  <Link href={`/services/${service.slug}`}>{service.title}</Link>
                </h2>
                <p>{service.shortDescription}</p>
              </div>
              <Link
                aria-label={`Read about ${service.title}`}
                className="service-arrow"
                href={`/services/${service.slug}`}
              >
                <span aria-hidden="true">↗</span>
              </Link>
            </article>
          ))}
        </div>
      </section>
      <section className="page-cta">
        <div className="section-container page-cta-inner">
          <p className="eyebrow">{page.eyebrow}</p>
          <h2>{page.title}</h2>
          <ActionLink href={bookingEnabled ? "/booking" : "/contact"}>
            {bookingEnabled ? "See the first steps" : "Ask about services"}
          </ActionLink>
        </div>
      </section>
    </div>
  );
}
