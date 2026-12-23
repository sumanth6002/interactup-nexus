import type { MetadataRoute } from "next";
import { programmes } from "../data/programmes";
import { stories, storyHref } from "../data/stories";
import { siteUrl } from "../lib/site-metadata";

export const dynamic = "force-static";

const pages = [
  "/", "/about/", "/colleges/", "/community/", "/community/chapter/", "/community/table/",
  "/experiences/", "/experiences/admack/", "/experiences/market/", "/experiences/pitch/", "/experiences/speak/",
  "/immersion/", "/institutions/", "/join/", "/live-projects/", "/opportunities/", "/partners/", "/passport/",
  "/pathways/", "/privacy/", "/programmes/", "/stories/",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...pages,
    ...programmes.map(({ slug }) => `/programmes/${slug}/`),
    ...stories.map(({ slug }) => storyHref(slug)),
  ].map((path) => ({ url: siteUrl + path }));
}
