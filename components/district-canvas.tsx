"use client";

import { useEffect, useEffectEvent, useRef, useState, type RefObject } from "react";
import type { createDistrictRenderer, DistrictDisplay } from "../lib/district-renderer";

type Props = {
  district: RefObject<HTMLElement | null>;
  display: DistrictDisplay;
  route: string;
  room: number | null;
  overview: boolean;
  onStopChange: (stop: number) => void;
  onSelect: (stop: number) => void;
};

export function DistrictCanvas({ district, display, route, room, overview, onStopChange, onSelect }: Props) {
  const [world, setWorld] = useState<"loading" | "ready" | "fallback">("loading");
  const surface = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const redraw = useRef<() => void>(undefined);
  const read = useEffectEvent(() => ({ ...display, overview, route, room }));
  const reportStop = useEffectEvent((stop: number) => onStopChange(stop));
  const selectStop = useEffectEvent((stop: number) => onSelect(stop));

  useEffect(() => {
    redraw.current?.();
  }, [display.good, display.round, display.sold, overview, route]);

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
    let walk = 0, targetWalk = 0, interior = 0;
    let width = 1, height = 1, top = 0;

    function render(time: number) {
      frame = 0;
      if (!renderer || !visible || document.hidden) return;
      readPosition(false);
      const seconds = time / 1000;
      const state = read();
      if (state.round !== shot || (state.sold ?? -1) !== sale) {
        shot = state.round;
        sale = state.sold ?? -1;
        saleAt = seconds;
      }
      const speed = motion.matches ? 1 : 1 - Math.exp(-Math.min(.1, seconds - last) * 6);
      last = seconds;
      const nextOverview = state.overview ? 1 : 0;
      const nextInterior = state.room === null ? 0 : 1;
      stop += (target - stop) * speed;
      overviewBlend += (nextOverview - overviewBlend) * speed;
      interior += (nextInterior - interior) * speed;
      walk += (targetWalk - walk) * speed;
      x += (targetX - x) * speed;
      y += (targetY - y) * speed;
      const age = seconds - saleAt;
      renderer.draw({ ...state, stop, overview: overviewBlend, age, x, y, walk, interior, reduced: motion.matches });
      if (!motion.matches && (Math.abs(target - stop) + Math.abs(nextOverview - overviewBlend) +
        Math.abs(nextInterior - interior) + Math.abs(targetWalk - walk) +
        Math.abs(targetX - x) + Math.abs(targetY - y) > .004 || (sale > 0 && age < 2.75))) enqueue();
    }

    function enqueue() {
      if (renderer && visible && !frame && !document.hidden) frame = requestAnimationFrame(render);
    }

    function readPosition(requestFrame = true) {
      const state = read();
      if (state.route !== lastRoute) {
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
      target = chapter + (motion.matches || chapter === sections.length - 1 ? 0 : Math.max(0, Math.min(1, (ratio - .53) / .47)));
      current = chapter;
      if (chapter !== homeChapter) {
        homeChapter = chapter;
        reportStop(chapter);
      }
      if (requestFrame && previous !== target) enqueue();
    }

    function scroll() { readPosition(); }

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
    intersection.observe(view);
    observer.observe(view);
    observer.observe(root);
    window.addEventListener("scroll", scroll, { passive: true });
    root.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("visibilitychange", enqueue);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("click", pick);
    canvas.addEventListener("webglcontextlost", fallback);
    motion.addEventListener("change", updateMotion);
    redraw.current = enqueue;
    readPosition();
    void import("../lib/district-renderer").then(({ createDistrictRenderer }) => {
      if (stopped || lost) return;
      renderer = createDistrictRenderer(canvas);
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
      cancelAnimationFrame(frame);
      renderer?.dispose();
      window.removeEventListener("scroll", scroll);
      root.removeEventListener("scroll", scroll);
      document.removeEventListener("visibilitychange", enqueue);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("click", pick);
      canvas.removeEventListener("webglcontextlost", fallback);
      motion.removeEventListener("change", updateMotion);
      redraw.current = undefined;
    };
  }, [district]);

  return <div ref={surface} className="district-scene" data-world={world} aria-hidden="true">
    <div className="district-fallback" />
    <canvas ref={canvasRef} />
    <div className="district-vignette" />
  </div>;
}
