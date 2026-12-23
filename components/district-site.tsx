"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Map, Menu, X } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type MouseEvent,
  type ReactNode,
} from "react";
import { official } from "../data/official";
import type { DistrictDisplay } from "../lib/district-renderer";
import { districtGuides, districtRoom, districtStops, labStation, labStations, type LabStationKey } from "../lib/district-stops";
import { DistrictCanvas } from "./district-canvas";
import { studioDestination, useStudioMotion } from "./studio-motion";

const marketDisplay = createContext<(display: DistrictDisplay) => void>(() => {});
const labTelemetry = createContext<(patch: Pick<DistrictDisplay, "arena" | "pitch" | "creative">) => void>(() => {});
const roomDisplay = createContext<(room: number, cue: number) => void>(() => {});
const roomCueValues = createContext<Readonly<Record<number, number>>>({});
const activeStop = createContext(0);
const destinationArt: Readonly<Record<string, string>> = {
  "/programmes/": "/media/hero-library.webp",
  "/stories/": "/media/hero-arena.webp",
  "/colleges/": "/media/hero-campus.webp",
  "/partners/": "/media/hero-workshop.webp",
};

export function useDistrictDisplay() {
  return useContext(marketDisplay);
}

export function useLabTelemetry() {
  return useContext(labTelemetry);
}

export function useDistrictCue() {
  return useContext(roomDisplay);
}

export function useRoomCue(room: number) {
  return useContext(roomCueValues)[room];
}

export function useActiveStop() {
  return useContext(activeStop);
}

function transitionKind(pathname: string) {
  const path = pathname.replace(/^\/|\/$/g, "");
  if (path.startsWith("programmes") || path.startsWith("pathways")) return "book";
  if (path === "experiences/speak") return "stage";
  if (path === "experiences/market") return "market";
  if (path === "experiences/pitch") return "pitch";
  if (path === "experiences/admack") return "atelier";
  if (path.startsWith("immersion") || path.startsWith("institutions")) return "delhi";
  if (path.startsWith("community")) return "community";
  return "passport";
}

export type CameraNavigation = { jump: number; flyTo: string | null };

function districtLink(element: EventTarget | null) {
  const anchor = element instanceof Element ? element.closest("a[href]") : null;
  if (!(anchor instanceof HTMLAnchorElement) || anchor.target || anchor.hasAttribute("download")) return null;
  const target = new URL(anchor.href);
  return target.origin === location.origin && !target.pathname.startsWith("//") && /^\/(?:[\w-]+\/)*$/.test(target.pathname) ? target : null;
}

function scrollToStop(index: number, focus: boolean) {
  const id = districtStops[index].id;
  document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  if (focus) document.getElementById(id + "-title")?.focus({ preventScroll: true });
}

export function DistrictSite({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const main = useRef<HTMLElement>(null);
  const shell = useRef<HTMLDivElement>(null);
  const guides = useRef<HTMLElement>(null);
  const mapToggle = useRef<HTMLButtonElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const pendingStop = useRef<number | null>(null);
  const pendingPage = useRef<string | null>(null);
  const cameraNavigation = useRef<CameraNavigation>({ jump: 0, flyTo: null });
  const refreshCamera = useRef<() => void>(undefined);
  const prewarmLabRef = useRef<((station: LabStationKey | null) => void) | undefined>(undefined);
  const bindCameraRefresh = useCallback((refresh: (() => void) | undefined) => {
    refreshCamera.current = refresh;
  }, []);
  const bindPrewarm = useCallback((prewarm: ((station: LabStationKey | null) => void) | undefined) => {
    prewarmLabRef.current = prewarm;
  }, []);
  const warmed = useRef(new Set<string>());
  const queuedLab = useRef(new Set<LabStationKey>());
  const [navigating, startNavigation] = useTransition();
  const [mapPage, setMapPage] = useState<string | null>(null);
  const [menuPage, setMenuPage] = useState<string | null>(null);
  const [homeStop, setHomeStop] = useState(-1);
  const [display, setDisplay] = useState<DistrictDisplay>({ good: 0, round: 0, sold: null });
  const [labData, setLabData] = useState<Pick<DistrictDisplay, "arena" | "pitch" | "creative">>({});
  const updateLab = useCallback((patch: Pick<DistrictDisplay, "arena" | "pitch" | "creative">) => {
    setLabData((prior) => ({ ...prior, ...patch }));
  }, []);
  const mergedDisplay = useMemo<DistrictDisplay>(() => ({ ...display, ...labData }), [display, labData]);
  const [cues, setCues] = useState<Readonly<Record<number, number>>>({});
  const showCue = useCallback((room: number, cue: number) => {
    setCues((prior) => (prior[room] === cue ? prior : { ...prior, [room]: cue }));
  }, []);
  const home = pathname === "/";
  const editorial = /^\/(programmes|colleges|partners|stories|opportunities|live-projects|immersion|about)(\/|$)/.test(pathname);
  const destination = studioDestination(pathname);
  const room = home ? null : districtRoom(pathname);
  const introducing = home && homeStop < 0;
  const stop = room ?? Math.max(0, homeStop);
  const overview = mapPage === pathname;
  const mobileMenuOpen = menuPage === pathname;
  const station = districtStops[stop];
  const currentLab = labStation(pathname);
  const labMeta = currentLab ? labStations.find((entry) => entry.key === currentLab) : undefined;
  const locationName = station.name;
  const visibleRoomTitle = labMeta && (labMeta.key === "pitch" || labMeta.key === "admack") ? labMeta.name : locationName;

  const prefetch = useCallback(
    (href: string) => {
      const network = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
      if (
        !navigator.onLine ||
        network?.saveData ||
        network?.effectiveType === "2g" ||
        network?.effectiveType === "slow-2g" ||
        warmed.current.has(href)
      ) {
        return;
      }
      warmed.current.add(href);
      router.prefetch(href, { onInvalidate: () => warmed.current.delete(href) });
      const artwork = destinationArt[href];
      if (artwork) {
        const image = new window.Image();
        image.src = artwork;
        void image.decode().catch(() => {});
      }
    },
    [router],
  );

  useLayoutEffect(() => {
    if (!home) return;
    const index = pendingStop.current ?? districtStops.findIndex(({ id }) => "#" + id === location.hash);
    const focus = pendingStop.current !== null;
    pendingStop.current = null;
    if (index < 0) return;
    cameraNavigation.current.jump++;
    scrollToStop(index, focus);
    refreshCamera.current?.();
    let activeHash = true;
    const cancel = () => {
      activeHash = false;
    };
    window.addEventListener("wheel", cancel, { passive: true, once: true });
    window.addEventListener("touchstart", cancel, { passive: true, once: true });
    window.addEventListener("pointerdown", cancel, { passive: true, once: true });
    window.addEventListener("keydown", cancel, { once: true });
    const realign = () => {
      if (!activeHash) return;
      cameraNavigation.current.jump++;
      scrollToStop(index, false);
      refreshCamera.current?.();
    };
    void document.fonts?.ready.then(realign);
    const target = document.getElementById(districtStops[index].id);
    const ro = target && main.current ? new ResizeObserver(realign) : null;
    if (ro && main.current) ro.observe(main.current);
    return () => {
      activeHash = false;
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchstart", cancel);
      window.removeEventListener("pointerdown", cancel);
      window.removeEventListener("keydown", cancel);
      ro?.disconnect();
    };
  }, [home]);

  useLayoutEffect(() => {
    if (pendingPage.current !== pathname && pendingPage.current !== pathname + "/") return;
    pendingPage.current = null;
    window.scrollTo({ top: 0, behavior: "instant" });
    main.current?.scrollTo({ top: 0, behavior: "instant" });
    const id = location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    else main.current?.querySelector("h1")?.focus({ preventScroll: true });
  }, [pathname]);

  const motion = useStudioMotion(pathname, main, shell, guides);

  useEffect(() => {
    if (!overview && !mobileMenuOpen) return;
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (overview) {
          setMapPage(null);
          mapToggle.current?.focus();
        }
        if (mobileMenuOpen) {
          setMenuPage(null);
          menuToggle.current?.focus();
        }
      }
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [overview, mobileMenuOpen]);

  useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return;
    const register = () => navigator.serviceWorker.register("/sw.js").catch(() => {});
    let timer: number | undefined;
    const schedule = () => { timer = window.setTimeout(register, 1800); };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      window.removeEventListener("load", schedule);
      window.clearTimeout(timer);
    };
  }, []);

  function selectStop(index: number, focus = false) {
    setMapPage(null);
    setMenuPage(null);
    const hash = "#" + districtStops[index].id;
    cameraNavigation.current.flyTo = null;
    if (home) {
      motion.cancel();
      cameraNavigation.current.jump++;
      if (location.hash !== hash) history.pushState(null, "", hash);
      scrollToStop(index, focus);
      refreshCamera.current?.();
    } else {
      if (!navigator.onLine) {
        location.assign(new URL("/" + hash, location.origin));
        return;
      }
      motion.navigate("/", () => {
        pendingStop.current = index;
        startNavigation(() => router.push("/" + hash, { scroll: false }));
      });
    }
  }

  function followLink(event: MouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!navigator.onLine) return;
    const target = districtLink(event.target);
    if (!target) return;
    if (target.pathname === location.pathname && target.search === location.search && target.hash) return;
    event.preventDefault();
    setMapPage(null);
    setMenuPage(null);
    const shouldFly =
      target.pathname !== location.pathname &&
      event.target instanceof Element &&
      Boolean(
        event.target.closest(".world-guides, .nav-join, .world-mobile-drawer, .lab-switcher, .lab-entry, .district-action, .district-secondary, .world-workspace"),
      );
    motion.navigate(target.pathname, () => {
      pendingStop.current = null;
      cameraNavigation.current.flyTo = shouldFly ? target.pathname : null;
      if (target.pathname !== location.pathname) pendingPage.current = target.pathname;
      startNavigation(() => router.push(target.pathname + target.search + target.hash, { scroll: false }));
    });
  }

  function prepareLink(element: EventTarget | null) {
    const target = districtLink(element);
    if (target && (target.pathname !== location.pathname || target.search !== location.search)) {
      prefetch(target.pathname + target.search);
      const targetLab = labStation(target.pathname);
      if (targetLab && prewarmLabRef.current && !queuedLab.current.has(targetLab)) {
        queuedLab.current.add(targetLab);
        const warm = () => prewarmLabRef.current?.(targetLab);
        if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(warm);
        else window.setTimeout(warm, 300);
      }
    }
  }

  return (
    <marketDisplay.Provider value={setDisplay}>
      <labTelemetry.Provider value={updateLab}>
        <roomDisplay.Provider value={showCue}>
          <roomCueValues.Provider value={cues}>
            <activeStop.Provider value={homeStop}>
            <div
              ref={shell}
              className="district-site"
              data-portal={destination ?? undefined}
              data-district-stop={stop}
              data-intro={introducing || undefined}
              data-overview={overview || undefined}
              data-interior={!home || undefined}
              data-editorial={editorial || undefined}
              data-room={locationName}
              data-room-key={station.key}
              data-lab-station={currentLab ?? undefined}
              data-navigating={navigating || undefined}
              onClick={followLink}
              onPointerOver={(event) => prepareLink(event.target)}
              onPointerDown={(event) => prepareLink(event.target)}
              onFocus={(event) => prepareLink(event.target)}
            >
              <a href="#main" className="skip-link">
                Skip to content
              </a>
              <div className="district-viewport">
                <DistrictCanvas
                  district={main}
                  navigation={cameraNavigation}
                  display={mergedDisplay}
                  cues={cues}
                  route={pathname}
                  room={room}
                  overview={overview}
                  visible={!editorial || overview}
                  onStopChange={setHomeStop}
                  onSelect={selectStop}
                  onCueSelect={showCue}
                  bindRefresh={bindCameraRefresh}
                  bindPrewarm={bindPrewarm}
                />
                {overview && (
                  <div className="district-overview wrap">
                    <div className="district-overview-heading">
                      <p className="district-kicker">InteractUp District</p>
                      <h2>
                        Pick a <em>stop.</em>
                      </h2>
                      <p>Choose a landmark or use the route below.</p>
                    </div>
                  </div>
                )}
                {!home && !overview && (
                  <div className="world-room-label" aria-hidden="true">
                    <span>
                      0{stop + 1} / 0{districtStops.length}
                    </span>
                    <strong>{visibleRoomTitle}</strong>
                  </div>
                )}
              </div>
              <div className="studio-environment" aria-hidden="true" />
              <header className="world-header">
                <div className="wrap world-header-inner">
                  {/* Native links keep direct and offline navigation available. */}
                  {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                  <a href="/" className="brand" aria-label="InteractUp home">
                    <Image src="/media/interactup-mark.webp" width={36} height={36} loading="eager" alt="" />
                    <span>
                      Interact<span className="brand-up">Up</span>
                    </span>
                  </a>
                  <nav ref={guides} className="world-guides" aria-label="Main" onPointerLeave={() => motion.preview(null)}
                    onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) motion.preview(null); }}>
                    <span className="world-guide-rail" aria-hidden="true" />
                    {districtGuides.map(([name, href]) => (
                      <a
                        href={href}
                        key={href}
                        data-destination={studioDestination(href)}
                        aria-current={destination === studioDestination(href) ? "page" : undefined}
                        onPointerEnter={(event) => { if (event.pointerType === "mouse") motion.preview(href); }}
                        onFocus={() => motion.preview(href)}
                      >
                        <span>{name}</span>
                      </a>
                    ))}
                  </nav>
                  <div className="world-header-actions">
                    <button
                      ref={mapToggle}
                      type="button"
                      className="district-map-toggle"
                      aria-pressed={overview}
                      onClick={() => {
                        setMenuPage(null);
                        setMapPage(overview ? null : pathname);
                      }}
                    >
                      {overview ? <X size={17} aria-hidden /> : <Map size={17} aria-hidden />}
                      <span>{overview ? "Close map" : "District map"}</span>
                    </button>
                    <button
                      ref={menuToggle}
                      type="button"
                      className="world-menu-toggle"
                      aria-expanded={mobileMenuOpen}
                      aria-controls="mobile-world-nav"
                      aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                      onClick={() => setMenuPage(mobileMenuOpen ? null : pathname)}
                    >
                      {mobileMenuOpen ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
                    </button>
                    <a className="nav-join" href="/join/">
                      Join InteractUp <ArrowUpRight size={15} aria-hidden />
                    </a>
                  </div>
                </div>
                {mobileMenuOpen && (
                  <nav id="mobile-world-nav" className="world-mobile-drawer wrap" aria-label="Mobile navigation">
                    {districtGuides.map(([name, href]) => (
                      <a key={href} href={href} aria-current={destination === studioDestination(href) ? "page" : undefined}>
                        {name}
                      </a>
                    ))}
                    <a href="/experiences/">Experience Lab</a>
                    <a href="/community/">Community</a>
                    <a href="/passport/" aria-current={pathname.startsWith("/passport/") ? "page" : undefined}>
                      Growth Passport
                    </a>
                    <a href="/about/" aria-current={pathname.startsWith("/about/") ? "page" : undefined}>
                      About InteractUp
                    </a>
                  </nav>
                )}
                <div className="world-navigation-progress" aria-hidden="true" />
              </header>
              <main ref={main} id="main" tabIndex={-1} inert={overview}>
                {home ? (
                  children
                ) : (
                  <div key={pathname} className="world-workspace" data-transition-kind={transitionKind(pathname)}>
                    <div className="world-workspace-top">
                      <a
                        href={"/#" + districtStops[stop].id}
                        onClick={(event) => {
                          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !navigator.onLine) return;
                          event.preventDefault();
                          selectStop(stop, true);
                        }}
                      >
                        <ArrowLeft size={15} aria-hidden /> {locationName}
                      </a>
                      {!editorial && <button
                        type="button"
                        onClick={() => {
                          setMapPage(pathname);
                          mapToggle.current?.focus();
                        }}
                      >
                        View district <Map size={15} aria-hidden />
                      </button>}
                    </div>
                    {currentLab && (
                      <nav className="lab-switcher" aria-label="Experience Lab stations">
                        {labStations.map((item) => (
                          <a
                            key={item.key}
                            href={item.href}
                            aria-current={currentLab === item.key ? "page" : undefined}
                          >
                            {item.label}
                          </a>
                        ))}
                      </nav>
                    )}
                    {children}
                    <footer className={editorial ? "world-workspace-footer editorial-footer" : "world-workspace-footer"}>
                      {editorial && <a href="/about/">About InteractUp</a>}
                      <a href="/passport/">Growth Passport</a>
                      <a href="/privacy/">Privacy &amp; local data</a>
                      <a href={official.home}>
                        Official InteractUp <ArrowUpRight size={13} aria-hidden />
                      </a>
                    </footer>
                  </div>
                )}
              </main>
              <div className="district-dock wrap">
                <nav aria-label="District stops" className="district-nav">
                  {districtStops.map((item, index) => (
                    <a
                      key={item.id}
                      href={"/#" + item.id}
                      aria-current={stop === index && !overview && !introducing ? "location" : undefined}
                      onClick={(event) => {
                        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !navigator.onLine) return;
                        event.preventDefault();
                        selectStop(index, true);
                      }}
                    >
                      <span aria-hidden="true">0{index + 1}</span>
                      {item.label}
                    </a>
                  ))}
                </nav>
              </div>
            </div>
          </activeStop.Provider>
          </roomCueValues.Provider>
        </roomDisplay.Provider>
      </labTelemetry.Provider>
    </marketDisplay.Provider>
  );
}
