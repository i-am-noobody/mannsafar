import Link from "next/link";
import Image from "next/image";
import { AdminNavigation } from "@/components/admin/AdminNavigation";
import { AdminLogoutButton } from "@/components/admin/AdminLogoutButton";

export function AdminShell({
  children,
  email,
}: Readonly<{
  children: React.ReactNode;
  email: string;
}>) {
  return (
    <div className="admin-shell">
      <a className="admin-skip-link" href="#admin-main">
        Skip to content
      </a>
      <aside className="admin-sidebar">
        <Link
          aria-label="Mannsafar practice dashboard"
          className="admin-brand"
          href="/admin"
        >
          <Image
            alt="Mannsafar — Transforming adversities into opportunities"
            className="admin-brand-logo"
            height={500}
            src="/images/brand/mannsafar-logo.jpeg"
            width={500}
          />
        </Link>
        <AdminNavigation />
        <div className="admin-account">
          <span className="admin-account-email">{email}</span>
          <AdminLogoutButton />
          <Link className="admin-public-link" href="/">
            View public website <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </aside>
      <div className="admin-main-column">
        <header className="admin-topbar">
          <p>Private practice workspace</p>
          <span>Signed in as {email}</span>
        </header>
        <main className="admin-main" id="admin-main">
          {children}
        </main>
      </div>
    </div>
  );
}
