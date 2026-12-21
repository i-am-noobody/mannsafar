import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getAdminFromCookies } from "@/lib/auth/session";
import { getPrismaClient } from "@/lib/prisma";
import { formatDate } from "@/utils/format-date";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

const quickLinks = [
  { href: "/admin/services", label: "Update therapy services" },
  { href: "/admin/blog", label: "Write a journal article" },
  { href: "/admin/messages", label: "Review enquiries" },
  { href: "/admin/settings", label: "Edit website details" },
] as const;

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<p className="admin-loading">Loading practice overview…</p>}>
      <AdminDashboardData />
    </Suspense>
  );
}

async function AdminDashboardData() {
  const admin = await getAdminFromCookies();
  if (!admin) {
    redirect("/admin/login");
  }

  await connection();
  const prisma = getPrismaClient();
  const [
    activeServices,
    publishedArticles,
    totalMessages,
    newMessages,
    recentMessages,
  ] = await Promise.all([
    prisma.service.count({ where: { isActive: true } }),
    prisma.blogPost.count({
      where: { status: "PUBLISHED", publishedAt: { lte: new Date() } },
    }),
    prisma.contactMessage.count(),
    prisma.contactMessage.count({ where: { status: "NEW" } }),
    prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, name: true, email: true, status: true, createdAt: true },
    }),
  ]);

  return (
    <div className="admin-dashboard">
      <header className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">Good to have you back</p>
          <h1>Practice overview</h1>
          <p>A quiet place to keep the website and enquiries in good order.</p>
        </div>
        <Link className="admin-primary-button" href="/admin/messages">
          Review new enquiries
        </Link>
      </header>

      <section aria-label="Website statistics" className="admin-stat-grid">
        <article className="admin-stat">
          <span>Active services</span>
          <strong>{activeServices}</strong>
          <Link href="/admin/services">Manage services</Link>
        </article>
        <article className="admin-stat">
          <span>Published articles</span>
          <strong>{publishedArticles}</strong>
          <Link href="/admin/blog">Manage journal</Link>
        </article>
        <article className="admin-stat">
          <span>New enquiries</span>
          <strong>{newMessages}</strong>
          <Link href="/admin/messages">Open inbox</Link>
        </article>
        <article className="admin-stat">
          <span>All enquiries</span>
          <strong>{totalMessages}</strong>
          <Link href="/admin/messages">View messages</Link>
        </article>
      </section>

      <div className="admin-dashboard-columns">
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <p className="admin-eyebrow">Inbox</p>
              <h2>Recent enquiries</h2>
            </div>
            <Link href="/admin/messages">View all</Link>
          </div>
          {recentMessages.length === 0 ? (
            <p className="admin-empty">There are no enquiries yet.</p>
          ) : (
            <ul className="admin-recent-list">
              {recentMessages.map((message) => (
                <li key={message.id}>
                  <Link href="/admin/messages">
                    <span>
                      <strong>{message.name}</strong>
                      <small>{message.email}</small>
                    </span>
                    <span>
                      <small>{formatDate(message.createdAt)}</small>
                      <small>{message.status.toLowerCase()}</small>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="admin-panel admin-quick-actions">
          <p className="admin-eyebrow">Keep things current</p>
          <h2>Quick actions</h2>
          <ul>
            {quickLinks.map((action) => (
              <li key={action.href}>
                <Link href={action.href}>
                  {action.label} <span aria-hidden="true">↗</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
