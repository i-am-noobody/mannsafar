import { ActionLink } from "@/components/ui/ActionLink";
import type { PublicSettings } from "@/types/content";

export function BookingCallout({ settings }: { settings: PublicSettings }) {
  const bookingEnabled = settings.bookingEnabled;
  return (
    <section className="booking-callout">
      <div className="section-container booking-callout-inner">
        <p className="eyebrow">When it feels right</p>
        <h2>
          {bookingEnabled
            ? settings.bookingHeading || "When it feels right"
            : "Booking is not currently open"}
        </h2>
        <p>
          {bookingEnabled
            ? settings.bookingBody || "Explore the steps in a booking preview."
            : "Please contact the practice to ask about availability."}
        </p>
        <ActionLink href={bookingEnabled ? "/booking" : "/contact"}>
          {bookingEnabled ? "Explore the booking steps" : "Contact the practice"}
        </ActionLink>
      </div>
    </section>
  );
}
