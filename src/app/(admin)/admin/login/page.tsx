import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = {
  title: "Administrator sign in",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main className="admin-login-page">
      <section aria-labelledby="admin-login-title" className="admin-login-panel">
        <Link aria-label="Mannsafar home" className="admin-login-brand" href="/">
          <Image
            alt="Mannsafar — Transforming adversities into opportunities"
            className="admin-login-logo"
            height={500}
            src="/images/brand/mannsafar-logo.jpeg"
            width={500}
          />
        </Link>
        <p className="admin-eyebrow">Private practice workspace</p>
        <h1 id="admin-login-title">Welcome back.</h1>
        <p className="admin-login-intro">
          Sign in to manage the public website and practice enquiries.
        </p>
        <AdminLoginForm />
        <p className="admin-login-note">
          Administrator access is limited to the account configured for this
          website.
        </p>
      </section>
    </main>
  );
}
