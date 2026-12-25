import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AboutContent } from "@/components/about/AboutContent";
import {
  getPublicPage,
  getPublicProfile,
  getPublicSiteSettings,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description:
    "Discover the thoughtful, collaborative approach behind Mannsafar therapy.",
};

export default function AboutPage() {
  return (
    <Suspense fallback={<p className="content-loading">Loading about details…</p>}>
      <AboutPageContent />
    </Suspense>
  );
}

async function AboutPageContent() {
  const [page, profile, settings] = await Promise.all([
    getPublicPage("about"),
    getPublicProfile(),
    getPublicSiteSettings(),
  ]);
  if (!page) {
    notFound();
  }

  return (
    <AboutContent
      bookingEnabled={settings?.bookingEnabled ?? false}
      page={page}
      profile={profile}
    />
  );
}
