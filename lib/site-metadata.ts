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
  "Explore speaking, leadership and live projects. Find InteractUp programmes and ways for colleges and brands to collaborate.";

const socialPreviewImage = {
  url: `${siteUrl}/media/social-district.jpg`,
  secureUrl: `${siteUrl}/media/social-district.jpg`,
  type: "image/jpeg",
  width: 1200,
  height: 630,
  alt: "InteractUp · Experience your potential. The District Programme Library on graphite.",
} as const;

export const sharedOpenGraph: NonNullable<Metadata["openGraph"]> = {
  title: { default: socialTitle, template: "%s · InteractUp" },
  description: socialDescription,
  siteName: "InteractUp",
  locale: "en_IN",
  type: "website",
  images: [socialPreviewImage],
};

export function editorialMetadata(title: string, description: string, path: string, image = "district"): Metadata {
  const preview = {
    ...socialPreviewImage,
    url: `${siteUrl}/media/social-${image}.jpg`,
    secureUrl: `${siteUrl}/media/social-${image}.jpg`,
    alt: `InteractUp · ${title}. An illustration from the InteractUp District.`,
  };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { ...sharedOpenGraph, title: `${title} · InteractUp`, description, url: siteUrl + path, images: [preview] },
    twitter: { card: "summary_large_image", title, description, images: [{ url: preview.url, alt: preview.alt }] },
  };
}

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
