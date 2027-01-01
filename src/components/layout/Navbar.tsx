"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/lib/site";
import { useMobileMenu } from "@/hooks/use-mobile-menu";
import { ActionLink } from "@/components/ui/ActionLink";

export function Navbar({ bookingEnabled }: { bookingEnabled: boolean }) {
  const pathname = usePathname();
  const { isOpen, closeMenu, toggleMenu } = useMobileMenu();

  return (
    <header className="site-header">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <div className="header-inner">
        <Link
          aria-label="Mannsafar home"
          className="brand"
          href="/"
          onClick={closeMenu}
        >
          <Image
            alt="Mannsafar — Transforming adversities into opportunities"
            className="brand-logo"
            height={500}
            src="/images/brand/mannsafar-logo.jpeg"
            width={500}
            priority
          />
        </Link>
        <button
          aria-controls="primary-navigation"
          aria-expanded={isOpen}
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          className="menu-toggle"
          onClick={toggleMenu}
          type="button"
        >
          <span />
          <span />
        </button>
        <nav
          aria-label="Main navigation"
          className={`primary-navigation${isOpen ? " is-open" : ""}`}
          id="primary-navigation"
        >
          {NAV_ITEMS.map((item) => (
            <Link
              className="nav-link"
              href={item.href}
              key={item.href}
              onClick={closeMenu}
              aria-current={pathname === item.href ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
          <ActionLink
            href={bookingEnabled ? "/booking" : "/contact"}
            onClick={closeMenu}
          >
            {bookingEnabled ? "Begin here" : "Contact us"}
          </ActionLink>
        </nav>
      </div>
    </header>
  );
}
