import type { PublicSettings } from "@/types/content";

export function ApproachSection({ settings }: { settings: PublicSettings }) {
  return (
    <section className="approach-section">
      <div className="section-container approach-layout">
        <div className="approach-quote">
          <p className="eyebrow">The way we work</p>
          <blockquote>
            {settings.homeApproachHeading ||
              "We may not always have the right answers. But we can listen."}
          </blockquote>
          <span className="quote-rule" />
          <p className="approach-caption">Mannsafar</p>
        </div>
        <div className="approach-list">
          <p className="eyebrow">A space to speak</p>
          <p>{settings.homeApproachBody ||
            "Creating spaces where people feel safe to speak, heard without judgment, and supported when they need it."}</p>
        </div>
      </div>
    </section>
  );
}
