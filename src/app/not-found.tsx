import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { NotFoundContent } from "@/components/layout/NotFoundContent";

export default function GlobalNotFound() {
  return (
    <div className="site-shell">
      <Navbar bookingEnabled={false} />
      <main id="main-content">
        <NotFoundContent />
      </main>
      <Footer />
    </div>
  );
}
