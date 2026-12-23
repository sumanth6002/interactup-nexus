import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./styles.css";
import "./motion.css";
import "./artwork.css";
import "./market-gateway.css";
import "./district-site.css";
import "./district-finish.css";
import "./editorial.css";
import "./studio.css";
import { DistrictSite } from "../components/district-site";
import { ArtworkMotion } from "../components/artwork-motion";
import { sharedOpenGraph, sharedTwitter, siteUrl, socialTitle } from "../lib/site-metadata";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: socialTitle, template: "%s · InteractUp" },
  description: "Public speaking, leadership and live projects for students and professionals. Explore InteractUp programmes and partnerships for colleges and brands.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/media/interactup-official.png" },
  openGraph: sharedOpenGraph,
  twitter: sharedTwitter,
};
export const viewport: Viewport = { themeColor: "#151619" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en-IN"><body><DistrictSite>{children}</DistrictSite><ArtworkMotion /></body></html>;
}
