"use client";

import { Plus } from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState, type RefObject } from "react";
import type { createDistrictRenderer, DistrictDisplay } from "../lib/district-renderer";
import { districtIndex } from "../lib/district-stops";
import type { CameraNavigation } from "./district-site";

type Props = {
  district: RefObject<HTMLElement | null>;
  navigation: RefObject<CameraNavigation>;
  display: DistrictDisplay;
  cues: Readonly<Record<number, number>>;
  route: string;
  room: number | null;
  overview: boolean;
  onStopChange: (stop: number) => void;
  onSelect: (stop: number) => void;
  bindRefresh: (refresh: (() => void) | undefined) => void;
};

function findAction(root: HTMLElement | null, stop: number) {
  return root?.querySelector<HTMLAnchorElement | HTMLButtonElement>("[data-world-control='" + stop + "']");
}

export function DistrictCanvas({ district, navigation, display, cues, route, room, overview, onStopChange, onSelect, bindRefresh }: Props) {
  const [world, setWorld] = useState<"loading" | "ready" | "fallback">("loading");
  const [marker, setMarker] = useState<{ stop: number; label: string } | null>(null);
  const surface = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const redraw = useRef<() => void>(undefined);
  const read = useEffectEvent(() => ({ ...display, cues, overview, route, room }));
  const reportStop = useEffectEvent((stop: number) => onStopChange(stop));
  const selectStop = useEffectEvent((stop: number) => onSelect(stop));

  useEffect(() => {
    redraw.current?.();
  }, [display, cues, overview, route]);

  useEffect(() => {
    const root = district.current;
    const view = surface.current;
    const canvas = canvasRef.current;
    if (!root || !view || !canvas) return;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let sections: HTMLElement[] = [];
    let lastRoute: string | undefined;
    let renderer: ReturnType<typeof createDistrictRenderer> | undefined;
    let stopped = false, lost = false, visible = true, frame = 0;
    let current = -1, homeChapter = -1, target = 0, stop = 0, overviewBlend = 0, shot = -1, sale = -1;
    let last = 0, saleAt = -6, x = 0, y = 0, targetX = 0, targetY = 0;
    let decisionAt = -6;
    let lastTraffic: DistrictDisplay["traffic"];
    let nearMarket = false;
    let walk = 0, targetWalk = 0, interior = 0, landmark = 0;
    let width = 1, height = 1, top = 0;
    let lastMarker = "";
    const viewport = view.parentElement!;
    let docked: HTMLElement | undefined;
    let snapCamera = true;
    let lastJump = navigation.current.jump;

    function render(time: number) {
      frame = 0;
      if (!renderer || !visible || document.hidden) return;
      readPosition(false);
      const seconds = time / 1000;
      const state = read();
      const inMarket = current === districtIndex.market && !state.overview;
      if (inMarket && (!nearMarket || lastTraffic !== state.traffic)) decisionAt = seconds;
      nearMarket = inMarket;
      lastTraffic = state.traffic;
      if (state.round !== shot || (state.sold ?? -1) !== sale) {
        shot = state.round;
        sale = state.sold ?? -1;
        saleAt = seconds;
      }
      const jump = snapCamera || lastJump !== navigation.current.jump;
      snapCamera = false;
      lastJump = navigation.current.jump;
      const speed = motion.matches || jump ? 1 : 1 - Math.exp(-Math.min(.1, seconds - last) * 6);
      last = seconds;
      const nextOverview = state.overview ? 1 : 0;
      const nextInterior = state.room === null ? 0 : 1;
      const nextLandmark = [0, -2.23, 2.25][state.cues[districtIndex.immersion] ?? 0] ?? 0;
      stop += (target - stop) * speed;
      overviewBlend += (nextOverview - overviewBlend) * speed;
      interior += (nextInterior - interior) * speed;
      walk += (targetWalk - walk) * speed;
      landmark += (nextLandmark - landmark) * speed;
      x += (targetX - x) * speed;
      y += (targetY - y) * speed;
      const age = seconds - saleAt;
      const elapsed = seconds - decisionAt;
      const travelling = Math.abs(target - stop) > .008;
      view!.toggleAttribute("data-travelling", travelling);
      renderer.draw({ ...state, stop, overview: overviewBlend, age, elapsed, now: seconds,
        x, y, walk, interior, landmark, travelling, reduced: motion.matches });
      const anchor = !state.overview && overviewBlend < .06 && Math.abs(stop - current) < .34
        ? renderer.projectAnchor(current) : null;
      const button = anchor ? findAction(root, current) : null;
      const label = button && !button.matches(":disabled") && !button.closest("[inert]")
        ? (button.dataset.worldLabel ?? button.textContent?.trim()) : "";
      const markerKey = label ? current + ":" + label : "";
      if (markerKey !== lastMarker) {
        lastMarker = markerKey;
        setMarker(label ? { stop: current, label } : null);
      }
      if (anchor) {
        viewport.style.setProperty("--anchor-x", (anchor.x * width).toFixed(1) + "px");
        viewport.style.setProperty("--anchor-y", (anchor.y * height).toFixed(1) + "px");
      }
      root!.parentElement!.style.setProperty("--camera-x", motion.matches ? "0" : x.toFixed(3));
      if (!motion.matches && (Math.abs(target - stop) + Math.abs(nextOverview - overviewBlend) +
        Math.abs(nextInterior - interior) + Math.abs(targetWalk - walk) + Math.abs(nextLandmark - landmark) +
        Math.abs(targetX - x) + Math.abs(targetY - y) > .004 || (inMarket && (sale >= 0 ? age < 4.15 : elapsed < 1.45)))) enqueue();
    }

    function enqueue() {
      if (renderer && visible && !frame && !document.hidden) frame = requestAnimationFrame(render);
    }

    function readPosition(requestFrame = true) {
      const state = read();
      if (state.route !== lastRoute) {
        const flight = navigation.current.flyTo;
        const shouldFly = !!lastRoute && (flight === state.route || flight === state.route + "/");
        snapCamera = !shouldFly;
        navigation.current.flyTo = null;
        sections = state.room === null ? Array.from(root!.querySelectorAll<HTMLElement>(".district-chapter")) : [];
        lastRoute = state.route;
      }
      if (state.room !== null) {
        current = target = state.room;
        const depth = Math.max(window.scrollY, root!.scrollTop);
        targetWalk = motion.matches ? 0 : Math.max(0, Math.min(depth / (height * 1.25), 1));
        if (requestFrame) enqueue();
        return;
      }
      if (!sections.length) return;
      targetWalk = 0;
      const local = top - root!.getBoundingClientRect().top;
      let chapter = 0;
      for (let i = 1; i < sections.length; i++) {
        if (local + 3 >= sections[i].offsetTop) chapter = i;
      }
      const start = sections[chapter].offsetTop;
      const next = sections[chapter + 1]?.offsetTop ?? start + height;
      const ratio = Math.max(0, (local - start) / Math.max(1, next - start));
      const previous = target;
      const release = .64;
      const obscured = motion.matches || chapter === sections.length - 1 ? 0 : Math.min(1, Math.max(0, (ratio - release) / .28));
      sections[chapter].style.setProperty("--chapter-obscured", obscured.toFixed(3));
      const landing = ratio <= release || chapter === sections.length - 1 ? sections[chapter] : undefined;
      if (landing !== docked) {
        if (docked) delete docked.dataset.docked;
        if (landing) landing.dataset.docked = "";
        docked = landing;
      }
      target = chapter + (motion.matches || chapter === sections.length - 1 ? 0 : Math.max(0, Math.min(1, (ratio - release) / (1 - release))));
      current = chapter;
      if (chapter !== homeChapter) {
        homeChapter = chapter;
        reportStop(chapter);
      }
      if (requestFrame && previous !== target) enqueue();
    }

    function scroll() { readPosition(); }

    function refresh() {
      readPosition();
      enqueue();
    }

    function restoreView() {
      navigation.current.flyTo = null;
      snapCamera = true;
      const section = document.getElementById(location.hash.slice(1));
      if (read().room === null && section?.classList.contains("district-chapter")) {
        section.scrollIntoView({ behavior: "instant" });
      }
      refresh();
    }

    function resize() {
      width = view!.clientWidth;
      height = view!.clientHeight;
      top = Number.parseFloat(getComputedStyle(view!.parentElement!).top) || 0;
      if (width && height) renderer?.resize(width, height);
      readPosition();
      enqueue();
    }

    function point(event: PointerEvent | MouseEvent) {
      const bounds = canvas!.getBoundingClientRect();
      return [(event.clientX - bounds.left) / width, (event.clientY - bounds.top) / height] as const;
    }
    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse" || !renderer) return;
      const cursor = point(event);
      const hit = renderer.pick(...cursor);
      canvas!.style.cursor = hit !== undefined && (hit !== current || read().overview) ? "pointer" : "";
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
      if (motion.matches) targetX = targetY = 0;
      readPosition();
      enqueue();
    }
    function pick(event: MouseEvent) {
      const hit = renderer?.pick(...point(event));
      if (hit !== undefined && (hit !== current || read().overview)) selectStop(hit);
    }
    function fallback() {
      lost = true;
      cancelAnimationFrame(frame);
      frame = 0;
      renderer?.dispose();
      renderer = undefined;
      setWorld("fallback");
    }

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      enqueue();
    });
    const observer = new ResizeObserver(resize);
    const actions = new MutationObserver((entries) => {
      if (entries.some(({ target }) => {
        const element = target instanceof HTMLElement ? target : target.parentElement;
        return !!element?.closest(".district-panel, .world-workspace");
      })) enqueue();
    });
    intersection.observe(view);
    observer.observe(view);
    observer.observe(root);
    actions.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["disabled", "data-world-control", "inert"] });
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("popstate", restoreView);
    window.addEventListener("hashchange", restoreView);
    root.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("visibilitychange", enqueue);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("click", pick);
    canvas.addEventListener("webglcontextlost", fallback);
    motion.addEventListener("change", updateMotion);
    redraw.current = enqueue;
    bindRefresh(refresh);
    readPosition();
    void import("../lib/district-renderer").then(({ createDistrictRenderer }) => {
      if (stopped || lost) return;
      renderer = createDistrictRenderer(canvas, enqueue);
      readPosition(false);
      stop = target;
      interior = read().room === null ? 0 : 1;
      resize();
      cancelAnimationFrame(frame);
      render(performance.now());
      setWorld("ready");
    }).catch(() => { if (!stopped) fallback(); });

    return () => {
      stopped = true;
      intersection.disconnect();
      observer.disconnect();
      actions.disconnect();
      cancelAnimationFrame(frame);
      renderer?.dispose();
      window.removeEventListener("scroll", scroll);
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
      bindRefresh(undefined);
    };
  }, [bindRefresh, district, navigation]);

  return <div ref={surface} className="district-scene" data-world={world}>
    <div className="district-standby" aria-hidden="true"><span /></div>
    <div className="district-fallback" aria-hidden="true" />
    <canvas ref={canvasRef} aria-hidden="true" />
    <div className="district-vignette" aria-hidden="true" />
    {world === "ready" && marker && !overview && (room === null || marker.stop === room) && <button type="button"
      className="scene-control" data-scene-stop={marker.stop} aria-label={"On model: " + marker.label}
      onClick={() => findAction(district.current, marker.stop)?.click()}><Plus size={13} aria-hidden /><span>{marker.label}</span></button>}
  </div>;
}
