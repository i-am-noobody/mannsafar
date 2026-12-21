import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ServicesContent } from "@/components/services/ServicesContent";
import { getPublicPage, getPublicServices } from "@/lib/content";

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
  const [page, services] = await Promise.all([
    getPublicPage("services"),
    getPublicServices(),
  ]);
  if (!page) {
    notFound();
  }

  return <ServicesContent page={page} services={services} />;
}
