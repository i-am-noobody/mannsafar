import { PageIntro } from "@/components/shared/PageIntro";
import { ActionLink } from "@/components/ui/ActionLink";
import { ContactForm } from "@/components/contact/ContactForm";
import type { PublicSettings } from "@/types/content";
import type { PublicPageContent } from "@prisma/client";

type ContactContentProps = {
  page: PublicPageContent;
  settings: PublicSettings | null;
};

export function ContactContent({ page, settings }: ContactContentProps) {
  const contactDetails = [
    settings?.contactEmail,
    settings?.contactPhone,
    settings?.contactAddress,
  ].filter((detail): detail is string => Boolean(detail));

  return (
    <div className="editorial-page">
      <section className="page-section contact-page">
        <PageIntro
          eyebrow={page.eyebrow}
          title={page.title}
          description={page.description}
        />
        <div className="contact-columns">
          <div className="contact-main">
            <p className="eyebrow">Take your time</p>
            <h2>{page.title}</h2>
            <p>{page.body}</p>
            {settings?.bookingEnabled && (
              <ActionLink href="/booking">Explore the booking preview</ActionLink>
            )}
          </div>
          <aside className="contact-aside">
            <h3>Practice contact details</h3>
            {contactDetails.length === 0 ? (
              <p>Contact details have not been added yet.</p>
            ) : (
              <ul>
                {contactDetails.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            )}
          </aside>
        </div>
        <ContactForm />
      </section>
    </div>
  );
}
