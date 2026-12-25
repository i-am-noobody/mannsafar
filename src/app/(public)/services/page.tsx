import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ServicesContent } from "@/components/services/ServicesContent";
import {
  getPublicPage,
  getPublicServices,
  getPublicSiteSettings,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Explore individual therapy, support through change, and online sessions.",
};

export default function ServicesPage() {
  return (
    <Suspense fallback={<p className="content-loading">Loading services…</p>}>
      <ServicesPageContent />
    </Suspense>
  );
}

async function ServicesPageContent() {
  const [page, services, settings] = await Promise.all([
    getPublicPage("services"),
    getPublicServices(),
    getPublicSiteSettings(),
  ]);
  if (!page) {
    notFound();
  }

  return (
    <ServicesContent
      bookingEnabled={settings?.bookingEnabled ?? false}
      page={page}
      services={services}
    />
  );
}
