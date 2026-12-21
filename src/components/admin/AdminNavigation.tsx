"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/profile", label: "Profile" },
  { href: "/admin/services", label: "Services" },
  { href: "/admin/blog", label: "Journal" },
  { href: "/admin/testimonials", label: "Testimonials" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/availability", label: "Availability" },
  { href: "/admin/pages", label: "Public pages" },
  { href: "/admin/faqs", label: "FAQs" },
  { href: "/admin/settings", label: "Site settings" },
] as const;

export function AdminNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="Administration" className="admin-navigation">
      {navigation.map((item) => {
        const isCurrent =
          pathname === item.href ||
          (item.href !== "/admin" && pathname.startsWith(`${item.href}/`));

        return (
          <Link
            aria-current={isCurrent ? "page" : undefined}
            href={item.href}
            key={item.href}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
