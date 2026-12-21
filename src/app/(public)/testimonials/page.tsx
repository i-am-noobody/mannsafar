import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { TestimonialPageContent } from "@/components/shared/TestimonialPageContent";
import { getPublicPage, getPublishedTestimonials } from "@/lib/content";

export const metadata: Metadata = {
  title: "Client reflections",
  description: "How Mannsafar approaches sharing client reflections with care.",
};

export default function TestimonialsPage() {
  return (
    <Suspense fallback={<p className="content-loading">Loading reflections…</p>}>
      <TestimonialsPageContent />
    </Suspense>
  );
}

async function TestimonialsPageContent() {
  const [page, testimonials] = await Promise.all([
    getPublicPage("testimonials"),
    getPublishedTestimonials(100),
  ]);
  if (!page) {
    notFound();
  }

  return (
    <TestimonialPageContent page={page} testimonials={testimonials} />
  );
}
