import type { Metadata } from "next";
import { Cormorant_Garamond, Nunito } from "next/font/google";
import Nav from "@/components/Nav";
import { GoogleAnalytics } from '@next/third-parties/google'
import "@/styles/globals.css";
import "@/styles/styles.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://braidsgothenburg.se"),
  title: {
    default: "Braids in Gothenburg | Book Afro Hair Stylist Online",
    template: "%s | Melroy Beauty Salon",
  },
  description:
    "Book professional braids in Gothenburg with clear prices, secure deposit, and fast online booking. Box braids, knotless braids, cornrows, and crotchet.",
  keywords: ["braids gothenburg", "box braids gothenburg", "hair braiding gothenburg", "knotless braids gothenburg", "crotchet install", "locs"],
    alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "sv_SE",
    url: "https://braidsgothenburg.se",
    siteName: "Melroy Beauty Salon",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sv">
      <body>
        {/* Google tag (gtag.js) */}
        <GoogleAnalytics gaId="G-K1EK1RRV4T" />
        <Nav />
        {children}
      </body>
    </html>
  );
}