import type { Metadata } from "next";
import { AdminResourceManager } from "@/components/admin/AdminResourceManager";
import {
  availabilityExceptionColumns,
  availabilityExceptionFilters,
  availabilityExceptionFields,
  availabilityRuleColumns,
  availabilityRuleFilters,
  availabilityRuleFields,
} from "@/components/admin/resource-config";

export const metadata: Metadata = {
  title: "Availability",
  robots: { index: false, follow: false },
};

export default function AdminAvailabilityPage() {
  return (
    <div className="admin-resource-stack">
      <AdminResourceManager
        columns={availabilityRuleColumns}
        createLabel="Add weekly rule"
        description="Maintain the practice's weekly availability configuration. The public booking remains a sample preview."
        endpoint="/api/admin/availability-rules"
        fields={availabilityRuleFields}
        filters={availabilityRuleFilters}
        title="Weekly availability"
      />
      <AdminResourceManager
        columns={availabilityExceptionColumns}
        createLabel="Add date exception"
        description="Record blocked dates or one-off availability overrides."
        endpoint="/api/admin/availability-exceptions"
        fields={availabilityExceptionFields}
        filters={availabilityExceptionFilters}
        title="Availability exceptions"
      />
    </div>
  );
}
