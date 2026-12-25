import Image from "next/image";
import { ActionLink } from "@/components/ui/ActionLink";
import type { PublicProfile, PublicSettings } from "@/types/content";

export function HomeIntroduction({
  profile,
  settings,
}: {
  profile: PublicProfile | null;
  settings: PublicSettings;
}) {
  return (
    <section className="hero-section">
      <div className="hero-content">
        <p className="eyebrow">
          {settings.homeHeroEyebrow ||
            "Mannsafar · Transforming adversities into opportunities."}
        </p>
        <h1>{settings.homeHeroTitle || "There is space to be heard."}</h1>
        <p className="hero-description">
          {settings.homeHeroDescription ||
            "Creating spaces where people feel safe to speak, heard without judgment, and supported when they need it."}
        </p>
        <div className="hero-actions">
          <ActionLink href="/contact">Start the conversation</ActionLink>
          <ActionLink
            href={settings.bookingEnabled ? "/booking" : "/contact"}
            variant="text"
          >
            {settings.bookingEnabled ? "Explore booking steps" : "Contact the practice"}{" "}
            <span aria-hidden="true">↗</span>
          </ActionLink>
        </div>
      </div>
      <figure className="hero-portrait">
        <div className="portrait-frame">
          <Image
            alt={profile?.imageAlt || "Portrait of the Mannsafar therapist."}
            className="portrait-image"
            fill
            fetchPriority="high"
            loading="eager"
            sizes="(max-width: 700px) 88vw, 42vw"
            src={profile?.imageUrl || "/images/portraits/mannsafar-therapist.webp"}
          />
        </div>
        <figcaption className="portrait-caption">
          <span>{profile?.displayName || "Mannsafar therapist"}</span>
          <span>
            {settings.homeHeroNote || profile?.professionalTitle || "Here to listen"}
          </span>
        </figcaption>
      </figure>
      <span aria-hidden="true" className="hero-side-note">
        LISTEN · UNDERSTAND · GROW
      </span>
    </section>
  );
}
