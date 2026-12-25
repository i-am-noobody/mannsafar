import type { Metadata } from "next";
import { AdminResourceManager } from "@/components/admin/AdminResourceManager";
import {
  contactMessageColumns,
  contactMessageFilters,
  contactMessageFields,
} from "@/components/admin/resource-config";

export const metadata: Metadata = {
  title: "Contact messages",
  robots: { index: false, follow: false },
};

export default function AdminMessagesPage() {
  return (
    <AdminResourceManager
      columns={contactMessageColumns}
      createLabel="Add message"
      description="Review and update enquiries received through the public contact form."
      endpoint="/api/admin/contact-messages"
      fields={contactMessageFields}
      filters={contactMessageFilters}
      title="Contact messages"
    />
  );
}
