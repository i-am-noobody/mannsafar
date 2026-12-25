import type { Metadata } from "next";
import { AdminResourceManager } from "@/components/admin/AdminResourceManager";
import {
  pageColumns,
  pageFilters,
  pageFields,
} from "@/components/admin/resource-config";

export const metadata: Metadata = {
  title: "Public pages",
  robots: { index: false, follow: false },
};

export default function AdminPagesPage() {
  return (
    <AdminResourceManager
      columns={pageColumns}
      createLabel="Add page content"
      description="Edit public page copy. A page with the key “campaigns” also controls homepage campaign text."
      endpoint="/api/admin/pages"
      fields={pageFields}
      filters={pageFilters}
      title="Public pages"
    />
  );
}
