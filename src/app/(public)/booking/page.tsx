import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BookingContent } from "@/components/booking/BookingContent";
import {
  getPublicPage,
  getPublicServices,
  getPublicSiteSettings,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "Booking preview",
  description:
    "Explore the steps in a therapy booking preview. No appointment or payment is submitted.",
};

export default function BookingPage() {
  return (
    <Suspense fallback={<p className="content-loading">Loading booking preview…</p>}>
      <BookingPageContent />
    </Suspense>
  );
}

async function BookingPageContent() {
  const [page, services, settings] = await Promise.all([
    getPublicPage("booking"),
    getPublicServices(),
    getPublicSiteSettings(),
  ]);
  if (!page) {
    notFound();
  }
  if (!settings) {
    return (
      <p className="content-empty" role="status">
        Booking preview settings have not been configured.
      </p>
    );
  }

  return (
    <BookingContent page={page} services={services} settings={settings} />
  );
}
