import Link from "next/link";
import type { PublicService, PublicSettings } from "@/types/content";

type HomeServicesProps = {
  services: PublicService[];
  settings: PublicSettings;
};

export function HomeServices({ services, settings }: HomeServicesProps) {
  return (
    <section className="home-services" id="services">
      <div className="section-container services-layout">
        <header className="services-heading">
          <p className="eyebrow">Ways we can work together</p>
          <h2>{settings.homeServicesHeading}</h2>
          <p>{settings.homeServicesBody}</p>
          <Link className="editorial-link" href="/services">
            Explore all services <span aria-hidden="true">↗</span>
          </Link>
        </header>
        <div className="service-list">
          {services.length === 0 && (
            <p className="content-empty">
              Service information is being prepared.
            </p>
          )}
          {services.map((service, index) => (
            <article className="service-row" key={service.slug}>
              <span className="service-number">0{index + 1}</span>
              <div>
                <h3>{service.title}</h3>
                <p>{service.shortDescription}</p>
              </div>
              <Link
                aria-label={`Learn about ${service.title}`}
                className="service-arrow"
                href={`/services/${service.slug}`}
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
