import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { LegalPageContent } from "@/components/shared/LegalPageContent";
import { getPublicPage, getPublicSiteSettings } from "@/lib/content";

export const metadata: Metadata = {
  title: "Terms and conditions",
  description: "Terms for using the Mannsafar therapist portfolio website.",
};

export default function TermsPage() {
  return (
    <Suspense fallback={<p className="content-loading">Loading terms…</p>}>
      <TermsPageContent />
    </Suspense>
  );
}

async function TermsPageContent() {
  const [page, settings] = await Promise.all([
    getPublicPage("terms"),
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
      content={settings?.termsAndConditions ?? ""}
    />
  );
}
