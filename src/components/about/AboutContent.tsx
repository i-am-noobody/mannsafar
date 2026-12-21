import Image from "next/image";
import { PageIntro } from "@/components/shared/PageIntro";
import { ActionLink } from "@/components/ui/ActionLink";

export function AboutContent() {
  return (
    <div className="editorial-page">
      <section className="page-section about-page-intro">
        <PageIntro
          eyebrow="About Mannsafar"
          title="A good conversation can make room for something new."
          description="Therapy is not about arriving as a finished version of yourself. It is a place to bring the questions, the unfinished thoughts, and the parts you have been holding on your own."
        />
      </section>
      <section className="about-story">
        <div className="about-story-image">
          <Image
            alt="Portrait of the Mannsafar therapist."
            fetchPriority="high"
            fill
            loading="eager"
            sizes="(max-width: 700px) 90vw, 40vw"
            src="/images/portraits/mannsafar-therapist.webp"
          />
        </div>
        <div className="about-story-copy">
          <p className="eyebrow">A space to be heard</p>
          <h2>Safe to speak. Heard without judgment. ...................</h2>
          <p>
            Creating spaces where people feel safe to speak, heard without
            judgment, and supported when they need it.
          </p>
          <blockquote className="about-listening-quote">
            We may not always have the right answers. But we can listen.
          </blockquote>
          <ActionLink href="/services" variant="outline">
            Explore ways of working
          </ActionLink>
        </div>
      </section>
      <section className="about-values">
        <div className="section-container values-layout">
          <p className="eyebrow">What matters in the room</p>
          <div>
            <h2>Change begins with the space to speak.</h2>
            <p>
              At Mannsafar, a conversation can begin with what feels possible
              to share today.
            </p>
          </div>
        </div>
      </section>
      <section className="page-section about-next-step">
        <p className="eyebrow">A first step, if it feels right</p>
        <h2>Start the conversation.</h2>
        <p>Explore the booking steps or get in touch with a question.</p>
        <div className="hero-actions">
          <ActionLink href="/booking">Explore the booking steps</ActionLink>
          <ActionLink href="/contact" variant="text">
            Visit the contact page <span aria-hidden="true">↗</span>
          </ActionLink>
        </div>
      </section>
    </div>
  );
}
