import Link from "next/link";
import type { PublicService, PublicSettings } from "@/types/content";

type OnlineConsultationProps = {
  services: PublicService[];
  settings: PublicSettings;
};

export function OnlineConsultation({
  services,
  settings,
}: OnlineConsultationProps) {
  const onlineService = services.find(
    (service) => service.slug === "online-therapy",
  );

  return (
    <section className="online-section">
      <div className="section-container online-layout">
        <div className="online-intro">
          <p className="eyebrow">{settings.onlineHeading}</p>
          <h2>{onlineService?.title ?? settings.onlineHeading}</h2>
          <p>{onlineService?.description ?? settings.onlineBody}</p>
          <Link
            className="editorial-link"
            href={onlineService ? `/services/${onlineService.slug}` : "/services"}
          >
            Explore the service <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <div className="online-steps">
          <p>{settings.onlineBody}</p>
        </div>
      </div>
    </section>
  );
}
