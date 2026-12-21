import type { Metadata } from "next";
import { AdminResourceManager } from "@/components/admin/AdminResourceManager";
import {
  profileColumns,
  profileFields,
  qualificationColumns,
  qualificationFields,
} from "@/components/admin/resource-config";

export const metadata: Metadata = {
  title: "Therapist profile",
  robots: { index: false, follow: false },
};

export default function AdminProfilePage() {
  return (
    <div className="admin-resource-stack">
      <AdminResourceManager
        columns={profileColumns}
        createLabel="Set up profile"
        deletable={false}
        description="Manage the public biography, therapeutic approach, and approved portrait."
        endpoint="/api/admin/profile"
        fields={profileFields}
        singleton
        title="Therapist profile"
      />
      <AdminResourceManager
        columns={qualificationColumns}
        createLabel="Add qualification"
        description="Add only qualifications that have been verified and may be published."
        endpoint="/api/admin/qualifications"
        fields={qualificationFields}
        title="Qualifications"
      />
    </div>
  );
}
