import type { Metadata } from "next";
import { AdminResourceManager } from "@/components/admin/AdminResourceManager";
import {
  pageColumns,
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
      description="Edit the public route introductions and long-form page copy."
      endpoint="/api/admin/pages"
      fields={pageFields}
      title="Public pages"
    />
  );
}
