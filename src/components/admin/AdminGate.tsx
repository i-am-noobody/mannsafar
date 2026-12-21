import { redirect } from "next/navigation";
import { getAdminFromCookies } from "@/lib/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";

export async function AdminGate({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const admin = await getAdminFromCookies();
  if (!admin) {
    redirect("/admin/login");
  }

  return <AdminShell email={admin.email}>{children}</AdminShell>;
}
