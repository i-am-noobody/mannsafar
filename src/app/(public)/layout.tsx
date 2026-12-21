import { Suspense } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="site-shell">
      <Suspense
        fallback={
          <header aria-hidden="true" className="site-header">
            <div className="header-inner" />
          </header>
        }
      >
        <Navbar />
      </Suspense>
      <main id="main-content">{children}</main>
      <Footer />
    </div>
  );
}
