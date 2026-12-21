import Link from "next/link";
import Image from "next/image";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand-block">
          <Link aria-label="Mannsafar home" className="footer-brand" href="/">
            <Image
              alt="Mannsafar — Transforming adversities into opportunities"
              className="footer-logo"
              height={500}
              src="/images/brand/mannsafar-logo.jpeg"
              width={500}
            />
          </Link>
          <p className="footer-safety">
            If you are in immediate danger, contact your local emergency
            service.
          </p>
        </div>
        <div className="footer-navigation">
          <nav aria-label="Explore" className="footer-links">
            <span className="footer-nav-label">Explore</span>
            <Link href="/about">About</Link>
            <Link href="/services">Services</Link>
            <Link href="/blog">Journal</Link>
          </nav>
          <nav aria-label="Information" className="footer-links">
            <span className="footer-nav-label">Information</span>
            <Link href="/testimonials">Client reflections</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </nav>
        </div>
        <p className="footer-note">
          © 2026 Mannsafar. A space for thoughtful conversation.
        </p>
      </div>
    </footer>
  );
}
