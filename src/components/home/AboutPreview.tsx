import Link from "next/link";
import type { PublicSettings } from "@/types/content";

export function AboutPreview({ settings }: { settings: PublicSettings }) {
  return (
    <section className="about-preview">
      <div className="section-container about-preview-inner">
        <p className="eyebrow">A little about this space</p>
        <div className="about-preview-copy">
          <h2>
            {settings.homeAboutHeading ||
              "You are the expert on your life. Therapy can help you hear yourself more clearly."}
          </h2>
          <p>{settings.homeAboutBody ||
            "Mannsafar is a place for honest conversation, gentle curiosity, and the possibility of change. There is room here for uncertainty, for mixed feelings, and for taking things one step at a time."}</p>
          <Link className="editorial-link" href="/about">
            Read about the approach <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <span aria-hidden="true" className="about-initial">
          m
        </span>
      </div>
    </section>
  );
}
