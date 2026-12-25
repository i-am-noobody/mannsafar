import type { Metadata } from "next";
import { AdminResourceManager } from "@/components/admin/AdminResourceManager";
import {
  faqColumns,
  faqFilters,
  faqFields,
} from "@/components/admin/resource-config";

export const metadata: Metadata = {
  title: "Frequently asked questions",
  robots: { index: false, follow: false },
};

export default function AdminFaqPage() {
  return (
    <AdminResourceManager
      columns={faqColumns}
      createLabel="Add question"
      description="Keep answers clear and only publish questions that are relevant to the practice."
      endpoint="/api/admin/faqs"
      fields={faqFields}
      filters={faqFilters}
      title="Frequently asked questions"
    />
  );
}
