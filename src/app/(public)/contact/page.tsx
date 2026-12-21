import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ContactContent } from "@/components/contact/ContactContent";
import { getPublicPage, getPublicSiteSettings } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Learn what to ask before a first conversation and how to use the booking preview.",
};

export default function ContactPage() {
  return (
    <Suspense fallback={<p className="content-loading">Loading contact details…</p>}>
      <ContactPageContent />
    </Suspense>
  );
}

async function ContactPageContent() {
  const [page, settings] = await Promise.all([
    getPublicPage("contact"),
    getPublicSiteSettings(),
  ]);
  if (!page) {
    notFound();
  }

  return <ContactContent page={page} settings={settings} />;
}
