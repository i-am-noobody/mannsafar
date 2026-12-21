import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ServiceDetailContent } from "@/components/services/ServiceDetailContent";
import { getPublicService } from "@/lib/content";

type ServicePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await getPublicService(slug);

  return service
    ? {
        title: service.title,
        description: service.shortDescription,
      }
    : { title: "Service not found" };
}

export default function ServiceDetailPage({
  params,
}: ServicePageProps) {
  return (
    <Suspense fallback={<p className="content-loading">Loading service…</p>}>
      <ServiceDetailPageContent params={params} />
    </Suspense>
  );
}

async function ServiceDetailPageContent({
  params,
}: ServicePageProps) {
  const { slug } = await params;
  const service = await getPublicService(slug);

  if (!service) {
    notFound();
  }

  return <ServiceDetailContent service={service} />;
}
