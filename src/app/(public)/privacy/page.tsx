import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { LegalPageContent } from "@/components/shared/LegalPageContent";
import { getPublicPage, getPublicSiteSettings } from "@/lib/content";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How this portfolio website handles information and privacy.",
};

export default function PrivacyPage() {
  return (
    <Suspense fallback={<p className="content-loading">Loading policy…</p>}>
      <LegalPage slug="privacy" />
    </Suspense>
  );
}

async function LegalPage({ slug }: { slug: "privacy" | "terms" }) {
  const [page, settings] = await Promise.all([
    getPublicPage(slug),
    getPublicSiteSettings(),
  ]);
  if (!page) {
    notFound();
  }

  return (
    <LegalPageContent
      eyebrow={page.eyebrow}
      title={page.title}
      description={page.description}
      content={settings?.privacyPolicy ?? ""}
    />
  );
}
