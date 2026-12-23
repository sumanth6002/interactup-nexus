"use client";

import { Plus } from "lucide-react";
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type RefObject } from "react";
import type { createDistrictRenderer, DistrictDisplay, OverviewPin } from "../lib/district-renderer";
import { districtIndex, districtStops, isMarketPitchPassage, labStation, type LabStationKey } from "../lib/district-stops";
import type { CameraNavigation } from "./district-site";

type Props = {
  district: RefObject<HTMLElement | null>;
  navigation: RefObject<CameraNavigation>;
  display: DistrictDisplay;
  cues: Readonly<Record<number, number>>;
  route: string;
  room: number | null;
  overview: boolean;
  visible: boolean;
  onStopChange: (stop: number) => void;
  onSelect: (stop: number) => void;
  onCueSelect: (room: number, cue: number) => void;
  bindRefresh: (refresh: (() => void) | undefined) => void;
  bindPrewarm: (prewarm: ((station: LabStationKey | null) => void) | undefined) => void;
};

function findAction(root: HTMLElement | null, stop: number) {
  return root?.querySelector<HTMLAnchorElement | HTMLButtonElement>("[data-world-control='" + stop + "']");
}

function smoothstep(x: number, edge0: number, edge1: number) {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(0.0001, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function DistrictCanvas({
  district,
  navigation,
  display,
  cues,
  route,
  room,
  overview,
  visible,
  onStopChange,
  onSelect,
  onCueSelect,
  bindRefresh,
  bindPrewarm,
}: Props) {
  const [world, setWorld] = useState<"loading" | "ready" | "fallback">("loading");
  const [marker, setMarker] = useState<{ stop: number; label: string } | null>(null);
  const [overviewPins, setOverviewPins] = useState<OverviewPin[]>([]);
  const surface = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const redraw = useRef<() => void>(undefined);
  const presentLabRoute = useRef<() => void>(undefined);
  const currentLab = labStation(route);
  const read = useEffectEvent(() => ({ ...display, labStation: currentLab, cues, overview, route, room, visible }));
  const reportStop = useEffectEvent((stop: number) => onStopChange(stop));
  const selectStop = useEffectEvent((stop: number) => onSelect(stop));
  const selectCue = useEffectEvent((targetRoom: number, cue: number) => onCueSelect(targetRoom, cue));

  useLayoutEffect(() => {
    presentLabRoute.current?.();
  }, [route]);

  useEffect(() => {
    redraw.current?.();
  }, [display, cues, overview, route, visible]);

  useEffect(() => {
    const root = district.current;
    const view = surface.current;
    const canvas = canvasRef.current;
    if (!root || !view || !canvas) return;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const stacked = matchMedia("(max-width: 760px)");
    const nativeScrollEnd = "onscrollend" in window;
    let settleTimer = 0;
    let lastScrollY = window.scrollY;
    let scrollDirection = 0;
    let sections: HTMLElement[] = [];
    let lastRoute: string | undefined;
    let lastLab: LabStationKey | null = null;
    let renderer: ReturnType<typeof createDistrictRenderer> | undefined;
    let hasPresentedFrame = false;
    let stopped = false;
    let lost = false;
    let frame = 0;
    let current = -1;
    let homeChapter = -1;
    let target = 0;
    let stop = 0;
    let introTarget = 1;
    let intro = 1;
    let overviewBlend = 0;
    let shot = -1;
    let sale = -1;
    let last = 0;
    let saleAt = -6;
    let cueAt = -6;
    let lastCuesRef: Readonly<Record<number, number>> | undefined;
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;
    let decisionAt = -6;
    let lastTraffic: DistrictDisplay["traffic"];
    let nearMarket = false;
    let walk = 0;
    let targetWalk = 0;
    let interior = 0;
    let landmark = 0;
    let width = 1;
    let height = 1;
    let top = 0;
    let positionDirty = true;
    let paintedCameraX = "";
    let socialAt = -6;
    let lastMarker = "";
    let lastOverviewKey = "";
    const viewport = view.parentElement!;
    let docked: HTMLElement | undefined;
    let paintedChapter = -1;
    let paintedReveal = "";
    let paintedIntro = "";
    let snapCamera = true;
    let lastJump = navigation.current.jump;
    let historyFrame = 0;

    let flightId = 0;
    let flightStartMs = 0;
    const flightDurationMs = 1050;
    let fromLab: LabStationKey | null = null;

    function render(time: number) {
      frame = 0;
      if (!renderer || width < 2 || height < 2 || document.hidden || !read().visible) return;
      if (positionDirty) readPosition(false);
      const seconds = time / 1000;
      const rawDt = last > 0 ? seconds - last : 0.016;
      const dt = Math.min(0.08, Math.max(0.008, rawDt));
      const overviewDt = Math.min(0.32, Math.max(0.008, rawDt));
      const state = read();
      const inMarket = current === districtIndex.market && !state.overview;
      if (inMarket && (!nearMarket || lastTraffic !== state.traffic)) decisionAt = seconds;
      nearMarket = inMarket;
      lastTraffic = state.traffic;
      if (state.cues !== lastCuesRef) {
        lastCuesRef = state.cues;
        cueAt = seconds;
        socialAt = seconds;
      }
      if (state.round !== shot || (state.sold ?? -1) !== sale) {
        shot = state.round;
        sale = state.sold ?? -1;
        saleAt = seconds;
      }
      const jump = snapCamera || lastJump !== navigation.current.jump;
      snapCamera = false;
      lastJump = navigation.current.jump;

      const flightElapsed = flightStartMs > 0 ? time - flightStartMs : flightDurationMs;
      const flightProgress = motion.matches || flightStartMs === 0 ? 1 : Math.min(1, Math.max(0, flightElapsed / flightDurationMs));
      const inFlight = !motion.matches && flightId > 0 && flightProgress < 1;

      const speed = motion.matches || jump ? 1 : 1 - Math.exp(-Math.min(0.1, dt) * 7.2);
      const overviewSpeed = motion.matches || jump ? 1 : 1 - Math.exp(-overviewDt * 11.5);
      last = seconds;
      const nextOverview = state.overview ? 1 : 0;
      const nextInterior = state.room === null ? 0 : 1;
      const nextLandmark = [0, -2.23, 2.25][state.cues[districtIndex.immersion] ?? 0] ?? 0;

      if (inFlight || jump || motion.matches) {
        stop = jump || inFlight ? target : stop + (target - stop) * speed;
        interior = jump || inFlight ? nextInterior : interior + (nextInterior - interior) * speed;
      } else {
        stop += (target - stop) * speed;
        interior += (nextInterior - interior) * speed;
      }
      overviewBlend += (nextOverview - overviewBlend) * overviewSpeed;
      intro = state.room === null ? intro + (introTarget - intro) * overviewSpeed : 0;
      if (Math.abs(intro - introTarget) < .003) intro = introTarget;
      walk += (targetWalk - walk) * speed;
      landmark += (nextLandmark - landmark) * speed;
      x += (targetX - x) * speed;
      y += (targetY - y) * speed;

      const previousStop = current;
      if (state.room === null) present(stop, intro);
      if (current !== previousStop || jump) socialAt = seconds;
      const age = seconds - saleAt;
      const elapsed = seconds - decisionAt;
      const cueAge = seconds - cueAt;
      const travelling = inFlight || Math.abs(target - stop) > 0.008 || (intro > 0 && intro < 1);
      view!.toggleAttribute("data-travelling", travelling);

      renderer.draw({
        ...state,
        stop,
        intro,
        overview: overviewBlend,
        age,
        elapsed,
        now: seconds,
        dt,
        x,
        y,
        walk,
        interior,
        landmark,
        travelling,
        reduced: motion.matches,
        flightId,
        flightProgress,
        fromLab,
      });
      if (!hasPresentedFrame && (intro < .999 || state.overview || renderer.readyForOpening())) {
        hasPresentedFrame = true;
        setWorld("ready");
      }

      if (flightProgress >= 1 && flightStartMs > 0) {
        flightStartMs = 0;
      }

      const panelAction = state.room === null && [districtIndex.library, districtIndex.workshop, districtIndex.welcome].includes(current);
      const anchor =
        !panelAction && !state.overview && !inFlight && intro < .06 && overviewBlend < 0.06 && Math.abs(stop - current) < 0.34
          ? renderer.projectAnchor(current, state.labStation)
          : null;
      const button = anchor ? findAction(root, current) : null;
      const label = button && !button.matches(":disabled") ? (button.dataset.worldLabel ?? button.textContent?.trim()) : "";
      const markerKey = label ? `${current}:${state.labStation ?? ""}:${label}` : "";
      if (markerKey !== lastMarker) {
        lastMarker = markerKey;
        setMarker(label ? { stop: current, label } : null);
      }
      if (anchor) {
        viewport.style.setProperty("--anchor-x", (anchor.x * width).toFixed(1) + "px");
        viewport.style.setProperty("--anchor-y", (anchor.y * height).toFixed(1) + "px");
      }

      if (state.overview && overviewBlend > 0.56) {
        const pins = renderer.projectOverviewAnchors();
        const key = pins.map((p) => `${p.stop}:${Math.round(p.x * 100)},${Math.round(p.y * 100)}`).join("|");
        if (key !== lastOverviewKey) {
          lastOverviewKey = key;
          setOverviewPins(pins);
        }
      } else if (lastOverviewKey !== "") {
        lastOverviewKey = "";
        setOverviewPins([]);
      }

      const cameraX = motion.matches ? "0" : x.toFixed(3);
      if (cameraX !== paintedCameraX) {
        root!.parentElement!.style.setProperty("--camera-x", cameraX);
        paintedCameraX = cameraX;
      }
      const speakingActive = state.labStation === "arena" && state.arena?.phase === "Speaking" && typeof state.arena.audioLevel === "number";
      const creativeOrbitActive = state.labStation === "admack" && (state.creative?.layout ?? "Orbit") === "Orbit";
      const socialIdleActive = seconds - socialAt < 2 && !state.overview &&
        (current === districtIndex.campus || current === districtIndex.welcome);

      if (
        !motion.matches &&
        (inFlight ||
          cueAge < 1.15 ||
          Math.abs(target - stop) +
            Math.abs(introTarget - intro) +
            Math.abs(nextOverview - overviewBlend) +
            Math.abs(nextInterior - interior) +
            Math.abs(targetWalk - walk) +
            Math.abs(nextLandmark - landmark) +
            Math.abs(targetX - x) +
            Math.abs(targetY - y) >
            0.004 ||
          (inMarket && (sale >= 0 ? age < 4.15 : elapsed < 1.45)) ||
          speakingActive ||
          creativeOrbitActive ||
          socialIdleActive)
      ) {
        enqueue();
      }
    }

    function enqueue() {
      if (renderer && !frame && !document.hidden && read().visible) frame = requestAnimationFrame(render);
    }

    function chapterPosition() {
      const local = top - root!.getBoundingClientRect().top;
      let chapter = 0;
      for (let i = 1; i < sections.length; i++) {
        if (local + 16 >= sections[i].offsetTop) chapter = i;
      }
      const start = sections[chapter].offsetTop;
      const next = sections[chapter + 1]?.offsetTop ?? start + height;
      const ratio = Math.max(0, (local - start) / Math.max(1, next - start));
      return { chapter, local, start, next, ratio };
    }

    function readPosition(requestFrame = true) {
      positionDirty = false;
      const state = read();
      if (state.route !== lastRoute) {
        const flight = navigation.current.flyTo;
        const shouldFly = !!lastRoute && (flight === state.route || flight === state.route + "/");
        if (shouldFly && !motion.matches) {
          fromLab = lastLab;
          flightId++;
          flightStartMs = performance.now();
          snapCamera = false;
        } else {
          snapCamera = !shouldFly;
          flightStartMs = 0;
        }
        navigation.current.flyTo = null;
        sections = state.room === null ? Array.from(root!.querySelectorAll<HTMLElement>(".district-chapter")) : [];
        lastRoute = state.route;
        lastLab = state.labStation ?? null;
      }
      if (state.room !== null) {
        current = target = state.room;
        introTarget = 0;
        const depth = Math.max(window.scrollY, root!.scrollTop);
        targetWalk = motion.matches ? 0 : Math.max(0, Math.min(depth / (height * 1.25), 1));
        if (requestFrame) enqueue();
        return;
      }
      if (!sections.length) return;
      targetWalk = 0;
      const { chapter, local, ratio } = chapterPosition();
      const introFraction = local / Math.max(1, sections[0].offsetTop);
      const previousIntro = introTarget;
      const previous = target;
      introTarget = motion.matches ? Number(introFraction < 1) : 1 - smoothstep(introFraction, .03, .98);
      target = chapter + (motion.matches || chapter === sections.length - 1 ? 0 : smoothstep(ratio, .36, 1));
      if (!renderer || motion.matches) present(chapter, introTarget);
      if (requestFrame && (previous !== target || previousIntro !== introTarget)) enqueue();
    }

    function present(progress: number, opening: number) {
      const chapter = Math.round(progress);
      const visibleIntro = smoothstep(opening, .52, 1).toFixed(3);
      if (visibleIntro !== paintedIntro) {
        root!.style.setProperty("--intro-copy", visibleIntro);
        paintedIntro = visibleIntro;
      }
      const stationReveal = 1 - smoothstep(Math.abs(progress - chapter), .10, .50);
      const reveal = (motion.matches ? 1 : stationReveal * (1 - smoothstep(opening, .01, .24))).toFixed(3);
      const section = sections[chapter];
      if (!section) return;
      if (docked && (docked !== section || reveal !== "1.000")) {
        delete docked.dataset.docked;
        docked = undefined;
      }
      if (chapter !== paintedChapter || reveal !== paintedReveal) {
        section.style.setProperty("--chapter-reveal", reveal);
        paintedChapter = chapter;
        paintedReveal = reveal;
      }
      if (reveal === "1.000" && docked !== section) {
        section.dataset.docked = "";
        docked = section;
      }
      current = chapter;
      const visibleChapter = opening >= .24 ? -1 : chapter;
      if (visibleChapter !== homeChapter) {
        homeChapter = visibleChapter;
        reportStop(visibleChapter);
      }
    }

    function scroll() {
      positionDirty = true;
      if (!renderer || motion.matches) readPosition(false);
      enqueue();
    }

    function settleChapter() {
      const state = read();
      if (state.room !== null || state.overview || motion.matches || sections.length < 2) return;
      const { chapter, local, start, next, ratio } = chapterPosition();
      if (local < sections[0].offsetTop || chapter === sections.length - 1) return;
      let destination: number;
      if (scrollDirection > 0 && ratio >= .67) {
        if (stacked.matches) {
          const panel = sections[chapter].querySelector(".district-panel");
          const dock = root!.parentElement!.querySelector(".district-dock");
          if (panel && panel.getBoundingClientRect().bottom > height + top - (dock?.clientHeight ?? 0) - 12) return;
        }
        destination = next;
      } else if (scrollDirection < 0 && !stacked.matches && ratio >= .36 && ratio <= .64) {
        destination = start;
      } else {
        return;
      }
      if (Math.abs(destination - local) > 16) {
        window.scrollTo({ top: window.scrollY + destination - local, behavior: "smooth" });
      }
    }

    function scrollWindow() {
      const position = window.scrollY;
      if (position !== lastScrollY) scrollDirection = Math.sign(position - lastScrollY);
      lastScrollY = position;
      scroll();
      if (!nativeScrollEnd) {
        window.clearTimeout(settleTimer);
        settleTimer = window.setTimeout(settleChapter, 145);
      }
    }

    function refresh() {
      positionDirty = true;
      if (renderer && !document.hidden) {
        cancelAnimationFrame(frame);
        render(performance.now());
      } else {
        readPosition();
      }
    }

    function restoreView() {
      navigation.current.flyTo = null;
      flightStartMs = 0;
      snapCamera = true;
      const section = document.getElementById(location.hash.slice(1));
      if (read().room === null && section?.classList.contains("district-chapter")) {
        section.scrollIntoView({ behavior: "instant" });
        refresh();
        return;
      }
      // The browser restores the scroll position after popstate on hashless entries.
      // Read that position on the next frame before consuming the camera snap.
      cancelAnimationFrame(historyFrame);
      historyFrame = requestAnimationFrame(() => {
        historyFrame = 0;
        snapCamera = true;
        refresh();
      });
    }

    function resize() {
      width = view!.clientWidth;
      height = view!.clientHeight;
      if (width && height) renderer?.resize(width, height);
      top = Number.parseFloat(getComputedStyle(viewport).top) || 0;
      readPosition();
      enqueue();
    }

    function point(event: PointerEvent | MouseEvent) {
      const bounds = canvas!.getBoundingClientRect();
      return [(event.clientX - bounds.left) / width, (event.clientY - bounds.top) / height] as const;
    }
    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse" || !renderer) return;
      if (intro > .05 && !read().overview) {
        canvas!.style.cursor = "";
        return;
      }
      const cursor = point(event);
      const hit = renderer.pick(...cursor, !read().overview);
      const interactiveSub = hit && hit.stop === current && (hit.book !== undefined || hit.sheet !== undefined);
      canvas!.style.cursor = hit !== undefined && (hit.stop !== current || read().overview || interactiveSub) ? "pointer" : "";
      if (motion.matches || read().overview) return;
      targetX = cursor[0] * 2 - 1;
      targetY = cursor[1] * 2 - 1;
      enqueue();
    }
    function leave() {
      targetX = targetY = 0;
      enqueue();
    }
    function updateMotion() {
      if (motion.matches) {
        targetX = targetY = 0;
        flightStartMs = 0;
      }
      top = Number.parseFloat(getComputedStyle(viewport).top) || 0;
      readPosition();
      enqueue();
    }
    function pick(event: MouseEvent) {
      if (intro > .05 && !read().overview) return;
      const hit = renderer?.pick(...point(event), !read().overview);
      if (!hit) return;
      if (hit.stop === current && !read().overview) {
        if (hit.book !== undefined) selectCue(districtIndex.library, hit.book);
        else if (hit.sheet !== undefined) selectCue(districtIndex.workshop, hit.sheet);
        return;
      }
      if (hit.stop !== current || read().overview) selectStop(hit.stop);
    }
    function fallback() {
      lost = true;
      cancelAnimationFrame(frame);
      frame = 0;
      renderer?.dispose();
      renderer = undefined;
      bindPrewarm(undefined);
      setWorld("fallback");
    }

    const observer = new ResizeObserver(resize);
    const actions = new MutationObserver((entries) => {
      if (
        entries.some(({ target }) => {
          const element = target instanceof HTMLElement ? target : target.parentElement;
          return !!element?.closest(".district-panel, .world-workspace");
        })
      ) {
        enqueue();
      }
    });
    observer.observe(view);
    observer.observe(root);
    actions.observe(root, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["disabled", "data-world-control", "inert"],
    });
    window.addEventListener("scroll", scrollWindow, { passive: true });
    if (nativeScrollEnd) window.addEventListener("scrollend", settleChapter);
    window.addEventListener("popstate", restoreView);
    window.addEventListener("hashchange", restoreView);
    root.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("visibilitychange", enqueue);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("click", pick);
    canvas.addEventListener("webglcontextlost", fallback);
    motion.addEventListener("change", updateMotion);
    redraw.current = () => {
      startRenderer();
      scroll();
    };
    presentLabRoute.current = () => {
      if (isMarketPitchPassage(lastLab, read().labStation)) refresh();
    };
    bindRefresh(refresh);
    top = Number.parseFloat(getComputedStyle(viewport).top) || 0;
    readPosition();

    let openingPaint = 0;
    let booting = false;
    function startRenderer() {
      if (renderer || booting || lost || !read().visible) return;
      booting = true;
      // Import after the opening paint. Font loading and the scene can proceed independently.
      openingPaint = requestAnimationFrame(() => {
        void import("../lib/district-renderer").then(({ createDistrictRenderer }) => {
          booting = false;
          if (stopped || lost || !read().visible) return;
          renderer = createDistrictRenderer(canvas!, enqueue);
          bindPrewarm((station) => renderer?.prewarmLab(station));
          readPosition(false);
          stop = target;
          intro = introTarget;
          interior = read().room === null ? 0 : 1;
          resize();
          cancelAnimationFrame(frame);
          render(performance.now());
        }).catch(() => {
          if (!stopped) fallback();
        });
      });
    }
    startRenderer();

    return () => {
      stopped = true;
      cancelAnimationFrame(openingPaint);
      cancelAnimationFrame(historyFrame);
      observer.disconnect();
      actions.disconnect();
      cancelAnimationFrame(frame);
      renderer?.dispose();
      window.removeEventListener("scroll", scrollWindow);
      window.removeEventListener("scrollend", settleChapter);
      window.clearTimeout(settleTimer);
      window.removeEventListener("popstate", restoreView);
      window.removeEventListener("hashchange", restoreView);
      root.removeEventListener("scroll", scroll);
      document.removeEventListener("visibilitychange", enqueue);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("click", pick);
      canvas.removeEventListener("webglcontextlost", fallback);
      motion.removeEventListener("change", updateMotion);
      redraw.current = undefined;
      presentLabRoute.current = undefined;
      bindRefresh(undefined);
      bindPrewarm(undefined);
    };
  }, [bindPrewarm, bindRefresh, district, navigation]);

  return (
    <div ref={surface} className="district-scene" data-world={world}>
      <div className="district-standby" aria-hidden="true">
        <span />
      </div>
      <div className="district-fallback" aria-hidden="true" />
      {route === "/" && <picture className="district-opening-plate">
        <source media="(max-aspect-ratio: 5/4) and (max-height: 720px)" srcSet="/media/district-opening-compact.webp" width={666} height={612} />
        <source media="(max-aspect-ratio: 5/4)" srcSet="/media/district-opening-portrait.webp" width={792} height={792} />
        {/* Native picture selects one pre-rendered camera frame before hydration. */}
        <img src="/media/district-opening-wide.webp" alt="" width={1620} height={810} fetchPriority="high" />
      </picture>}
      <canvas ref={canvasRef} aria-hidden="true" />
      <div className="district-vignette" aria-hidden="true" />
      {world === "ready" && overview && overviewPins.length > 0 && (
        <div className="overview-pins" aria-label="District landmarks">
          {overviewPins.map((pin) => {
            const stopMeta = districtStops[pin.stop];
            return (
              <button
                key={stopMeta.id}
                type="button"
                className="overview-pin"
                style={{ left: `${(pin.x * 100).toFixed(1)}%`, top: `${(pin.y * 100).toFixed(1)}%` }}
                onClick={() => onSelect(pin.stop)}
              >
                <span>0{pin.stop + 1}</span>
                {stopMeta.label}
              </button>
            );
          })}
        </div>
      )}
      {world === "ready" && marker && !overview && (room === null || marker.stop === room) && (
        <button
          type="button"
          className="scene-control"
          data-scene-stop={marker.stop}
          aria-label={"On model: " + marker.label}
          onClick={() => {
            const button = findAction(district.current, marker.stop);
            if (button && !button.closest("[inert]")) button.click();
          }}
        >
          <Plus size={13} aria-hidden />
          <span>{marker.label}</span>
        </button>
      )}
    </div>
  );
}
