import type { Metadata } from "next";
import { AdminResourceManager } from "@/components/admin/AdminResourceManager";
import {
  settingsColumns,
  settingsFields,
} from "@/components/admin/resource-config";

export const metadata: Metadata = {
  title: "Website settings",
  robots: { index: false, follow: false },
};

export default function AdminSettingsPage() {
  return (
    <AdminResourceManager
      columns={settingsColumns}
      createLabel="Set up website settings"
      deletable={false}
      description="Manage contact details, public copy, illustrative booking settings, and legal text."
      endpoint="/api/admin/settings"
      fields={settingsFields}
      singleton
      title="Website settings"
    />
  );
}
