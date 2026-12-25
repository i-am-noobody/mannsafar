import Link from "next/link";
import type { PublicService } from "@/types/content";
import { ActionLink } from "@/components/ui/ActionLink";

type ServiceDetailContentProps = {
  bookingEnabled: boolean;
  service: PublicService;
};

export function ServiceDetailContent({
  bookingEnabled,
  service,
}: ServiceDetailContentProps) {
  const sections = service.content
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
    <article className="detail-page">
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/services">Services</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{service.title}</span>
      </nav>
      <header className="detail-intro">
        <p className="eyebrow">A way of working</p>
        <h1>{service.title}</h1>
        <p>{service.description}</p>
        <div className="detail-meta">
          <span>{service.durationMinutes} minutes</span>
          <span>In-person or online, where available</span>
        </div>
      </header>
      <div className="detail-body">
        {sections.map((section, index) => (
          <section className="detail-section" key={section.heading}>
            <span className="service-number">0{index + 1}</span>
            <div>
              <h2>{section.heading}</h2>
              {section.paragraph && <p>{section.paragraph}</p>}
            </div>
          </section>
        ))}
      </div>
      <aside className="detail-cta">
        <div>
          <p className="eyebrow">When you feel ready</p>
          <h2>We can begin with a conversation.</h2>
        </div>
        <ActionLink href={bookingEnabled ? "/booking" : "/contact"}>
          {bookingEnabled ? "Explore booking" : "Ask about this service"}
        </ActionLink>
      </aside>
    </article>
  );
}
