"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { official } from "../data/official";
import { Action, Ribbon } from "./primitives";

const nav = [
  ["3D District", "/#district-market"],
  ["Programmes", "/programmes/"], ["Experience Lab", "/experiences/"], ["Immersion", "/immersion/"],
  ["Community", "/community/"], ["About", "/about/"],
];

function Brand() {
  // eslint-disable-next-line @next/next/no-html-link-for-pages -- Native navigation allows cross-document animation.
  return <a href="/" className="brand" aria-label="InteractUp home">
    <Image src="/media/interactup-mark.webp" width={38} height={38} loading="eager" alt="" />
    <span>Interact<span className="brand-up">Up</span></span>
  </a>;
}

export function Header() {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  useEffect(() => {
    if (!open) return;
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenPath(null);
        document.getElementById("menu-toggle")?.focus();
      }
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [open]);
  useEffect(() => {
    let install: number | undefined;
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      install = window.setTimeout(() => { navigator.serviceWorker.register("/sw.js").catch(() => {}); }, 350);
    }
    let marked: HTMLAnchorElement | null = null;
    function clearTransition() {
      marked?.removeAttribute("data-transition-origin");
      marked = null;
    }
    function handleLocalLink(event: MouseEvent) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(anchor instanceof HTMLAnchorElement) || anchor.target || anchor.origin !== window.location.origin || anchor.hash) return;
      if (anchor.hasAttribute("data-programme-link")) {
        clearTransition();
        marked = anchor;
        marked.setAttribute("data-transition-origin", "");
      }
    }
    document.addEventListener("click", handleLocalLink, true);
    window.addEventListener("pageshow", clearTransition);
    return () => {
      if (install !== undefined) window.clearTimeout(install);
      document.removeEventListener("click", handleLocalLink, true);
      window.removeEventListener("pageshow", clearTransition);
      clearTransition();
    };
  }, []);
  return <header className="site-header">
    <div className="wrap nav-wrap"><Brand />
      <nav id="site-navigation" className={open ? "site-nav is-open" : "site-nav"} aria-label="Main">
        {nav.map(([label, href]) => <a key={href} href={href} aria-current={pathname === href || pathname?.startsWith(href) ? "page" : undefined} onClick={() => setOpenPath(null)}>{label}</a>)}
        <a className="mobile-institutions" href="/institutions/" onClick={() => setOpenPath(null)}>Institution Studio</a>
      </nav>
      <div className="nav-actions"><a href="/join/" className="nav-join">Join InteractUp <ArrowUpRight size={15} aria-hidden /></a>
        <button id="menu-toggle" type="button" className="menu-toggle" aria-controls="site-navigation" aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpenPath(open ? null : pathname)}>{open ? <X /> : <Menu />}</button>
      </div>
    </div>
  </header>;
}

export function Footer() {
  return <footer className="site-footer tone-cherry">
    <div className="wrap">
      <div className="foot-campaign" data-artwork="closing">
        <h2><span>Make your</span>{" "}<em>move.</em></h2>
        <div className="actions"><Action href="/join/" kind="butter">Join InteractUp</Action><Action href="/programmes/" kind="outline">Explore programmes</Action></div>
        <div className="foot-signal" aria-hidden="true"><Ribbon fine trace /></div>
      </div>
      <div className="foot-links">
        <div><Brand /><p>Concept website for the InteractUp Nexus National Hackathon.</p></div>
        <div><strong>Explore</strong><a href="/pathways/">Opportunity Explorer</a><a href="/passport/">Growth Passport</a><a href="/institutions/">Institutional enquiries</a><a href="/live-projects/">Live Projects</a></div>
        <div><strong>Official channels</strong><a href={official.contact}>WhatsApp · {official.phone}</a><a href={official.instagram}>Instagram ↗</a><a href={official.linkedin}>LinkedIn ↗</a><a href={official.home}>Official site &amp; member portal ↗</a></div>
        <div><strong>Project</strong><a href="/privacy/">Privacy &amp; local data</a><a href={official.hackathon}>Hackathon listing ↗</a></div>
      </div>
      <p className="foot-small">InteractUp · Experience Your Potential</p>
    </div>
  </footer>;
}
