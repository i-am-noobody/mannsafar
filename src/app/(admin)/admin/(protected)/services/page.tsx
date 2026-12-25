import type { Metadata } from "next";
import { AdminResourceManager } from "@/components/admin/AdminResourceManager";
import {
  serviceFilters,
  serviceColumns,
  serviceFields,
} from "@/components/admin/resource-config";

export const metadata: Metadata = {
  title: "Therapy services",
  robots: { index: false, follow: false },
};

export default function AdminServicesPage() {
  return (
    <AdminResourceManager
      columns={serviceColumns}
      createLabel="Add service"
      description="Edit service details and illustrative fees. Only active services appear publicly."
      endpoint="/api/admin/services"
      fields={serviceFields}
      filters={serviceFilters}
      deleteWarning="Deleting a service also deletes its availability rules and exceptions. Linked testimonials remain, but lose their service association."
      title="Therapy services"
    />
  );
}
