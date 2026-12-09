import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./styles.css";
import "./motion.css";
import "./journey.css";
import "./editorial.css";
import "./artwork.css";
import "./market-gateway.css";
import { Footer, Header } from "../components/site";
import { ArtworkMotion } from "../components/artwork-motion";

const siteUrl = process.env.SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined);

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: { default: "InteractUp · Experience Your Potential", template: "%s · InteractUp" },
  description: "Play the Delhi Market Challenge, practise real-world skills and find an InteractUp programme for your next move.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/media/interactup-official.png" },
  openGraph: {
    title: { default: "InteractUp · Experience Your Potential", template: "%s · InteractUp" },
    description: "A new digital experience for India’s student, professional and founder community.",
    type: "website",
    images: siteUrl ? [{ url: "/media/janpath-diorama.webp", alt: "Illustrated miniature Delhi market at dusk" }] : undefined,
  },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#C6E8FA" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en-IN"><body><a href="#main" className="skip-link">Skip to content</a><Header />
    <main id="main" tabIndex={-1}>{children}</main><Footer /><ArtworkMotion /></body></html>;
}
