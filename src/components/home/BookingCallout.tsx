import { ActionLink } from "@/components/ui/ActionLink";
import type { PublicSettings } from "@/types/content";

export function BookingCallout({ settings }: { settings: PublicSettings }) {
  return (
    <section className="booking-callout">
      <div className="section-container booking-callout-inner">
        <p className="eyebrow">When it feels right</p>
        <h2>{settings.bookingHeading}</h2>
        <p>{settings.bookingBody}</p>
        <ActionLink href="/booking">Explore the booking steps</ActionLink>
      </div>
    </section>
  );
}
