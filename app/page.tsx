import type { Metadata } from "next";
import "./home-fonts.css";
import { MarketGateway } from "../components/market-gateway";
import { sharedOpenGraph, siteUrl } from "../lib/site-metadata";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    ...sharedOpenGraph,
    url: `${siteUrl}/`,
  },
};

export default function Home() {
  return <MarketGateway />;
}
