import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./styles.css";
import "./motion.css";
import "./artwork.css";
import "./market-gateway.css";
import "./district-site.css";
import "./district-finish.css";
import { DistrictSite } from "../components/district-site";
import { ArtworkMotion } from "../components/artwork-motion";
import { sharedOpenGraph, sharedTwitter, siteUrl, socialTitle } from "../lib/site-metadata";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: socialTitle, template: "%s · InteractUp" },
  description: "Play the Delhi Market Challenge, practise real-world skills and find an InteractUp programme for your next move.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/media/interactup-official.png" },
  openGraph: sharedOpenGraph,
  twitter: sharedTwitter,
};
export const viewport: Viewport = { themeColor: "#211823" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en-IN"><body><DistrictSite>{children}</DistrictSite><ArtworkMotion /></body></html>;
}
