import type { Metadata } from "next";

const DEFAULT_SITE_URL = "https://interactup-nexus-two.vercel.app";

/** Canonical HTTPS origin used to resolve social preview metadata into absolute URLs at build time. */
export const siteUrl = (
  process.env.SITE_URL ||
  (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : undefined) ||
  DEFAULT_SITE_URL
).replace(/\/+$/, "");

export const socialTitle = "InteractUp · Experience Your Potential";
const socialDescription =
  "A new digital experience for India’s student, professional and founder community.";

const socialPreviewImage = {
  url: `${siteUrl}/media/interactup-district-og-v2.png`,
  secureUrl: `${siteUrl}/media/interactup-district-og-v2.png`,
  type: "image/png",
  width: 1200,
  height: 630,
  alt: "InteractUp Nexus — Interactive 3D District featuring the Programme Library, Project Workshop, Speaking Arena, Janpath Market, Delhi Immersion, Campus Commons, and Welcome Desk.",
} as const;

export const sharedOpenGraph: NonNullable<Metadata["openGraph"]> = {
  title: { default: socialTitle, template: "%s · InteractUp" },
  description: socialDescription,
  siteName: "InteractUp",
  locale: "en_IN",
  type: "website",
  images: [socialPreviewImage],
};

export const sharedTwitter: NonNullable<Metadata["twitter"]> = {
  card: "summary_large_image",
  title: socialTitle,
  description: socialDescription,
  images: [
    {
      url: socialPreviewImage.url,
      alt: socialPreviewImage.alt,
      width: socialPreviewImage.width,
      height: socialPreviewImage.height,
    },
  ],
};
