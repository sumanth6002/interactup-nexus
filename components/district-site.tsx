"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Map, X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { official } from "../data/official";
import type { DistrictDisplay } from "../lib/district-renderer";
import { districtRoom, districtStops } from "../lib/district-stops";
import { DistrictCanvas } from "./district-canvas";

const marketDisplay = createContext<(display: DistrictDisplay) => void>(() => {});
const roomDisplay = createContext<(room: number, cue: number) => void>(() => {});

export function useDistrictDisplay() {
  return useContext(marketDisplay);
}

export function useDistrictCue() {
  return useContext(roomDisplay);
}

const guides = [
  ["Programmes", "/programmes/"], ["Experience Lab", "/experiences/"],
  ["Delhi Immersion", "/immersion/"], ["Community", "/community/"],
];

function scrollToStop(index: number, focus: boolean) {
  const id = districtStops[index].id;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id)?.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
  if (focus) document.getElementById(id + "-title")?.focus({ preventScroll: true });
}

export function DistrictSite({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const main = useRef<HTMLElement>(null);
  const mapToggle = useRef<HTMLButtonElement>(null);
  const pendingStop = useRef<number | null>(null);
  const pendingPage = useRef<string | null>(null);
  const [mapPage, setMapPage] = useState<string | null>(null);
  const [homeStop, setHomeStop] = useState(0);
  const [display, setDisplay] = useState<DistrictDisplay>({ good: 0, round: 0, sold: null });
  const [cues, setCues] = useState<Readonly<Record<number, number>>>({});
  const showCue = useCallback((room: number, cue: number) => {
    setCues((prior) => prior[room] === cue ? prior : { ...prior, [room]: cue });
  }, []);
  const home = pathname === "/";
  const room = home ? null : districtRoom(pathname);
  const stop = room ?? homeStop;
  const overview = mapPage === pathname;
  const locationName = districtStops[stop].name;

  useEffect(() => {
    if (!home || pendingStop.current === null) return;
    const index = pendingStop.current;
    pendingStop.current = null;
    scrollToStop(index, true);
  }, [home]);

  useEffect(() => {
    if (pendingPage.current !== pathname && pendingPage.current !== pathname + "/") return;
    pendingPage.current = null;
    window.scrollTo({ top: 0, behavior: "instant" });
    main.current?.scrollTo({ top: 0, behavior: "instant" });
    const id = location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    else main.current?.querySelector("h1")?.focus({ preventScroll: true });
  }, [pathname]);


  useEffect(() => {
    if (!overview) return;
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMapPage(null);
        mapToggle.current?.focus();
      }
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [overview]);

  useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return;
    const id = window.setTimeout(() => { navigator.serviceWorker.register("/sw.js").catch(() => {}); }, 350);
    return () => window.clearTimeout(id);
  }, []);

  function selectStop(index: number, focus = false) {
    setMapPage(null);
    const hash = "#" + districtStops[index].id;
    if (home) {
      if (location.hash !== hash) history.pushState(null, "", hash);
      requestAnimationFrame(() => scrollToStop(index, focus));
    } else {
      if (!navigator.onLine) {
        // The offline worker serves cached HTML for document navigations.
        location.assign(new URL("/" + hash, location.origin));
        return;
      }
      pendingStop.current = index;
      router.push("/" + hash, { scroll: false });
    }
  }

  function followLink(event: MouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (!(anchor instanceof HTMLAnchorElement) || anchor.target || anchor.hasAttribute("download") || !navigator.onLine) return;
    const target = new URL(anchor.href);
    if (target.origin !== location.origin || target.pathname.startsWith("//") || !/^\/(?:[\w-]+\/)*$/.test(target.pathname)) return;
    if (target.pathname === location.pathname && target.search === location.search && target.hash) return;
    event.preventDefault();
    setMapPage(null);
    if (target.pathname !== location.pathname) pendingPage.current = target.pathname;
    router.push(target.pathname + target.search + target.hash, { scroll: false });
  }

  return <marketDisplay.Provider value={setDisplay}><roomDisplay.Provider value={showCue}>
    <div className="district-site" data-district-stop={stop} data-overview={overview || undefined}
      data-interior={!home || undefined} data-room={locationName} onClick={followLink}>
      <a href="#main" className="skip-link">Skip to content</a>
      <div className="district-viewport">
        <DistrictCanvas district={main} display={display} cues={cues} route={pathname} room={room}
          overview={overview} onStopChange={setHomeStop} onSelect={selectStop} />
        {overview && <div className="district-overview wrap">
          <div className="district-overview-heading"><p className="district-kicker">InteractUp District</p><h2>Pick a <em>stop.</em></h2>
            <p>Choose a landmark or use the route below.</p></div>
        </div>}
        {!home && !overview && <div className="world-room-label" aria-hidden="true">
          <span>0{stop + 1} / 0{districtStops.length}</span><strong>{locationName}</strong>
        </div>}
      </div>
      <header className="world-header">
        <div className="wrap world-header-inner">
          {/* Native links keep direct and offline navigation available. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className="brand" aria-label="InteractUp home">
            <Image src="/media/interactup-mark.webp" width={36} height={36} loading="eager" alt="" />
            <span>Interact<span className="brand-up">Up</span></span>
          </a>
          <nav className="world-guides" aria-label="Main">
            {guides.map(([name, href]) => <a href={href} key={href}
              aria-current={pathname.startsWith(href) ? "page" : undefined}>{name}</a>)}
          </nav>
          <div className="world-header-actions">
            <button ref={mapToggle} type="button" className="district-map-toggle" aria-pressed={overview} onClick={() => setMapPage(overview ? null : pathname)}>
              {overview ? <X size={17} aria-hidden /> : <Map size={17} aria-hidden />}<span>{overview ? "Close map" : "District map"}</span>
            </button>
            <a className="nav-join" href="/join/">Join InteractUp <ArrowUpRight size={15} aria-hidden /></a>
          </div>
        </div>
      </header>
      <main ref={main} id="main" tabIndex={-1} inert={overview}>
        {home ? children : <div key={pathname} className="world-workspace">
          <div className="world-workspace-top">
            <a href={"/#" + districtStops[stop].id} onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !navigator.onLine) return;
              event.preventDefault();
              selectStop(stop, true);
            }}><ArrowLeft size={15} aria-hidden /> {locationName}</a>
            <button type="button" onClick={() => { setMapPage(pathname); mapToggle.current?.focus(); }}>View district <Map size={15} aria-hidden /></button>
          </div>
          {children}
          <footer className="world-workspace-footer">
            <a href="/passport/">Growth Passport</a><a href="/privacy/">Privacy &amp; local data</a>
            <a href={official.home}>Official InteractUp <ArrowUpRight size={13} aria-hidden /></a>
          </footer>
        </div>}
      </main>
      <div className="district-dock wrap">
        <nav aria-label="District stops" className="district-nav">
          {districtStops.map((item, index) => <a key={item.id} href={"/#" + item.id}
            aria-current={stop === index && !overview ? "location" : undefined}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !navigator.onLine) return;
              event.preventDefault();
              selectStop(index, true);
            }}><span aria-hidden="true">0{index + 1}</span>{item.label}</a>)}
        </nav>
      </div>
    </div>
  </roomDisplay.Provider></marketDisplay.Provider>;
}
