import Image from "next/image";
import { ArrowDown, ArrowUpRight, Play } from "lucide-react";
import type { ReactNode } from "react";
import { storyHref, type Story } from "../data/stories";

export function EditorialHero({ category, title, accent, lead, children, plate }: {
  category: string; title: string; accent?: string; lead: string; children?: ReactNode; plate?: ReactNode;
}) {
  return <section className={"editorial-hero" + (plate ? " editorial-hero-split" : "")}>
    <div className="editorial-hero-copy">
      <p className="editorial-kicker">{category}</p>
      <h1 tabIndex={-1}>{title}{accent && <> <em>{accent}</em></>}</h1>
      <p className="editorial-lead">{lead}</p>
      {children}
    </div>
    {plate}
  </section>;
}

export function DistrictPlate({ scene, caption, eager = false }: {
  scene: "library" | "campus" | "workshop" | "arena" | "immersion" | "map";
  caption: string;
  eager?: boolean;
}) {
  const map = scene === "map";
  return <figure className="editorial-plate" data-scene={scene}>
    <Image src={map ? "/media/district-map.webp" : "/media/hero-" + scene + ".webp"}
      width={map ? 1400 : 1080} height={map ? 788 : 770} alt=""
      loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} sizes="(max-width: 760px) 100vw, 52vw" />
    <figcaption>{caption}</figcaption>
  </figure>;
}

export function JumpAction({ href, children }: { href: string; children: ReactNode }) {
  return <a className="action action--primary editorial-jump" href={href}>{children}<ArrowDown aria-hidden size={16} /></a>;
}

export function EvidenceLink({ story, label }: { story: Story; label?: string }) {
  return <a className="evidence-link" href={storyHref(story.slug)}>
    <span><small>{label ?? story.status}</small><strong>{story.title}</strong></span>
    <ArrowUpRight aria-hidden size={22} />
  </a>;
}

export function OriginalMedia({ media, caption }: {
  media: NonNullable<Story["media"]>; caption: string;
}) {
  return <figure className="original-media">
    <a href={media.href} target="_blank" rel="noreferrer">
      <Play aria-hidden size={21} />
      <span>{media.label}</span>
      <ArrowUpRight aria-hidden size={17} />
    </a>
    <figcaption>{caption}</figcaption>
  </figure>;
}
