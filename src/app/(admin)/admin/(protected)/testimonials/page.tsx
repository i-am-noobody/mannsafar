import type { Metadata } from "next";
import { AdminResourceManager } from "@/components/admin/AdminResourceManager";
import {
  testimonialColumns,
  testimonialFilters,
  testimonialFields,
} from "@/components/admin/resource-config";

export const metadata: Metadata = {
  title: "Client reflections",
  robots: { index: false, follow: false },
};

export default function AdminTestimonialsPage() {
  return (
    <AdminResourceManager
      columns={testimonialColumns}
      createLabel="Add reflection"
      description="Client reflections stay unpublished unless consent is recorded and granted."
      endpoint="/api/admin/testimonials"
      fields={testimonialFields}
      filters={testimonialFilters}
      title="Client reflections"
    />
  );
}
