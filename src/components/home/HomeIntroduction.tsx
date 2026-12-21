import Image from "next/image";
import { ActionLink } from "@/components/ui/ActionLink";

export function HomeIntroduction() {
  return (
    <section className="hero-section">
      <div className="hero-content">
        <p className="eyebrow">
          Mannsafar · Transforming adversities into opportunities.
        </p>
        <h1>There is space to be heard.</h1>
        <p className="hero-description">
          Creating spaces where people feel safe to speak, heard without
          judgment, and supported when they need it.
        </p>
        <div className="hero-actions">
          <ActionLink href="/contact">Start the conversation</ActionLink>
          <ActionLink href="/booking" variant="text">
            Explore booking steps <span aria-hidden="true">↗</span>
          </ActionLink>
        </div>
      </div>
      <figure className="hero-portrait">
        <div className="portrait-frame">
          <Image
            alt="Portrait of the Mannsafar therapist."
            className="portrait-image"
            fill
            fetchPriority="high"
            loading="eager"
            sizes="(max-width: 700px) 88vw, 42vw"
            src="/images/portraits/mannsafar-therapist.webp"
          />
        </div>
        <figcaption className="portrait-caption">
          <span>Mannsafar therapist</span>
          <span>Here to listen</span>
        </figcaption>
      </figure>
      <span aria-hidden="true" className="hero-side-note">
        LISTEN · UNDERSTAND · GROW
      </span>
    </section>
  );
}
