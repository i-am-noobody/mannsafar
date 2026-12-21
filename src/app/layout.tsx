import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import "./admin.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Mannsafar | Transforming adversities into opportunities",
    template: "%s | Mannsafar",
  },
  description:
    "Mannsafar offers a calm, compassionate space for therapy, self-understanding, and meaningful change.",
  applicationName: "Mannsafar",
  openGraph: {
    type: "website",
    siteName: "Mannsafar",
    title: "Mannsafar | Transforming adversities into opportunities",
    description:
      "Mannsafar offers a calm, compassionate space for therapy, self-understanding, and meaningful change.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      className={`${inter.variable} ${playfairDisplay.variable}`}
      data-scroll-behavior="smooth"
      lang="en"
    >
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
