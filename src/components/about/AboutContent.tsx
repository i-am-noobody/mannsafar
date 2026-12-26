import Image from "next/image";
import { PageIntro } from "@/components/shared/PageIntro";
import { ActionLink } from "@/components/ui/ActionLink";
import type { PublicPageContent } from "@prisma/client";
import type { PublicProfile } from "@/types/content";

export function AboutContent({
  page,
  profile,
  bookingEnabled,
}: {
  page: PublicPageContent;
  profile: PublicProfile | null;
  bookingEnabled: boolean;
}) {
  const biography = profile?.biography || page.body;
  const biographyParagraphs = biography.split(/\n{2,}/).filter(Boolean);

  return (
    <div className="editorial-page">
      <section className="page-section about-page-intro">
        <PageIntro
          eyebrow={page.eyebrow}
          title={page.title}
          description={page.description}
        />
      </section>
      <section className="about-story">
        <div className="about-story-image">
          <Image
            alt={profile?.imageAlt || "Portrait of the Mannsafar therapist."}
            fetchPriority="high"
            fill
            loading="eager"
            sizes="(max-width: 700px) 90vw, 40vw"
            src={profile?.imageUrl || "/images/portraits/mannsafar-therapist.webp"}
          />
        </div>
        <div className="about-story-copy">
          <p className="eyebrow">
            {profile?.professionalTitle || "A space to be heard"}
          </p>
          <h2>{profile?.displayName || "A space to be heard."}</h2>
          {profile?.shortBio && <p>{profile.shortBio}</p>}
          {biographyParagraphs.map((paragraph, index) => (
            <p key={`${index}-${paragraph}`}>{paragraph}</p>
          ))}
          {profile?.qualifications.length ? (
            <div className="about-qualifications">
              <p className="eyebrow">Qualifications</p>
              <ul>
                {profile.qualifications.map((qualification) => (
                  <li key={qualification.id}>
                    {qualification.title}
                    {qualification.institution
                      ? ` · ${qualification.institution}`
                      : ""}
                    {qualification.year ? ` · ${qualification.year}` : ""}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <blockquote className="about-listening-quote">
            We may not always have the right answers. hjhgjhgjBut we can listen.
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
              {profile?.therapeuticApproach ||
                "At Mannsafar, a conversation can begin with what feels possible to share today."}
            </p>
          </div>
        </div>
      </section>
      <section className="page-section about-next-step">
        <p className="eyebrow">A first step, if it feels right</p>
        <h2>Start the conversation.</h2>
        <p>
          {bookingEnabled
            ? "Explore the booking steps or get in touch with a question."
            : "Get in touch with a question or to ask about availability."}
        </p>
        <div className="hero-actions">
          <ActionLink href={bookingEnabled ? "/booking" : "/contact"}>
            {bookingEnabled ? "Explore the booking steps" : "Contact the practice"}
          </ActionLink>
          <ActionLink href="/contact" variant="text">
            Visit the contact page <span aria-hidden="true">↗</span>
          </ActionLink>
        </div>
      </section>
    </div>
  );
}
