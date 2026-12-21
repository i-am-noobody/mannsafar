import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminGate } from "@/components/admin/AdminGate";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function ProtectedAdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <Suspense
      fallback={
        <main className="admin-loading" role="status">
          Checking administrator session…
        </main>
      }
    >
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}
