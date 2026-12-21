import type { Metadata } from "next";
import { AboutContent } from "@/components/about/AboutContent";

export const metadata: Metadata = {
  title: "About",
  description:
    "Discover the thoughtful, collaborative approach behind Mannsafar therapy.",
};

export default function AboutPage() {
  return <AboutContent />;
}
