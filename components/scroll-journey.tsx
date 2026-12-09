"use client";

import { useEffect, useId, useRef } from "react";
import { createJourneyPath, distanceAtHeight } from "../lib/journey-path";

export function ScrollJourney() {
  const id = useId();
  const frame = useRef<SVGSVGElement>(null);
  const geometry = useRef<SVGPathElement>(null);
  const opening = useRef<SVGPathElement>(null);
  const reveal = useRef<SVGGElement>(null);
  const tip = useRef<SVGGElement>(null);

  useEffect(() => {
    const svg = frame.current;
    const path = geometry.current;
    const start = opening.current;
    const stroke = reveal.current;
    const marker = tip.current;
    const root = svg?.parentElement;
    const origin = root?.querySelector<HTMLElement>(".journey-origin");
    const baseline = origin?.parentElement;
    const footer = document.querySelector<HTMLElement>(".site-footer");
    if (!svg || !path || !start || !stroke || !marker || !root || !origin || !baseline || !footer) return;

    const chapters = [...root.querySelectorAll<HTMLElement>("[data-journey-chapter]")];
    const story = root.querySelector<HTMLElement>(".doc-section");
    const pin = story?.querySelector<HTMLElement>(".documentary-pin");
    const reel = pin?.querySelector<HTMLElement>("[data-reel-step]");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let mounted = true;
    let startY = 0;
    let length = 0;
    let samples: { y: number; length: number }[] = [];
    let rendered = 0;
    let scrollFrame = 0;
    let layoutFrame = 0;
    let previousTime = 0;
    let travelSpeed = 1;
    let headerHeight = 0;
    let storyRange: { start: number; length: number } | null = null;

    function paint(distance: number) {
      stroke!.setAttribute("stroke-dashoffset", (length - distance).toFixed(2));
      const point = path!.getPointAtLength(distance);
      marker!.setAttribute("transform", `translate(${point.x.toFixed(2)} ${point.y.toFixed(2)})`);
    }

    function readTarget(top: number) {
      return distanceAtHeight(samples, top + window.innerHeight * .69);
    }

    function paintStory(top: number) {
      if (!reel) return;
      const progress = storyRange && !reduced.matches ? (top - storyRange.start) / storyRange.length : 0;
      const ordinal = Math.max(0, Math.min(2, Math.floor(progress * 3)));
      const step = String(ordinal);
      if (reel.dataset.reelStep !== step) reel.dataset.reelStep = step;
      const drift = String(Math.round(Math.max(0, Math.min(1, progress * 3 - ordinal)) * 100) / 100);
      if (reel.style.getPropertyValue("--reel-drift") !== drift) reel.style.setProperty("--reel-drift", drift);
    }

    function tick(time: number) {
      scrollFrame = 0;
      if (reduced.matches || document.hidden || !samples.length) return;

      const top = window.scrollY - startY;
      const target = readTarget(top);
      const elapsed = previousTime ? Math.min(40, time - previousTime) : 16;
      previousTime = time;
      // A deep jump skips only the length that has already gone offscreen.
      const firstVisible = distanceAtHeight(samples, top + headerHeight + 15);
      const lastVisible = distanceAtHeight(samples, top + window.innerHeight - 22);
      rendered = Math.max(firstVisible, Math.min(lastVisible, rendered));
      const remaining = target - rendered;
      const step = Math.min(Math.abs(remaining), travelSpeed * elapsed, Math.max(1, Math.abs(remaining) * elapsed / 160));
      rendered += Math.sign(remaining) * step;
      if (Math.abs(target - rendered) <= .6) {
        rendered = target;
        previousTime = 0;
      }
      paint(rendered);
      paintStory(top);
      if (rendered !== target) scrollFrame = requestAnimationFrame(tick);
    }

    function requestScroll() {
      if (!scrollFrame && !reduced.matches && !document.hidden && samples.length) scrollFrame = requestAnimationFrame(tick);
    }

    function syncPosition() {
      cancelAnimationFrame(scrollFrame);
      scrollFrame = 0;
      previousTime = 0;
      if (!samples.length) return;
      svg!.dataset.static = String(reduced.matches);
      const top = window.scrollY - startY;
      rendered = reduced.matches ? length : readTarget(top);
      paint(rendered);
      paintStory(top);
    }

    function measure() {
      layoutFrame = 0;
      if (!mounted) return;
      const site = root!.getBoundingClientRect();
      const openingBox = origin!.getBoundingClientRect();
      const footerBox = footer!.getBoundingClientRect();
      const styles = getComputedStyle(footer!);
      const gutter = Math.max(12, Math.min(42, (openingBox.width > 160 ? 14 : 10) + (site.width - 390) * .020));
      startY = site.top + window.scrollY;
      travelSpeed = Math.max(.44, Math.min(1.4, site.width / 1350));
      headerHeight = document.querySelector(".site-header")?.getBoundingClientRect().height ?? 0;
      storyRange = null;
      if (story && pin) {
        const pinStyles = getComputedStyle(pin);
        if (pinStyles.position === "sticky") {
          const bounds = story.getBoundingClientRect();
          const storyStyles = getComputedStyle(story);
          const paddingTop = parseFloat(storyStyles.paddingTop);
          const available = bounds.height - paddingTop - parseFloat(storyStyles.paddingBottom) - pin.offsetHeight;
          if (available > 1) {
            storyRange = {
              start: bounds.top - site.top + paddingTop - parseFloat(pinStyles.top),
              length: available,
            };
          }
        }
      }
      const layout = createJourneyPath({
        width: site.width,
        gutter,
        origin: {
          left: openingBox.left - site.left,
          right: openingBox.right - site.left,
          y: openingBox.top - site.top + openingBox.height / 2,
          amplitude: Math.min(25, openingBox.height * .37),
          departure: baseline!.getBoundingClientRect().bottom - site.top - 5,
        },
        chapters: chapters.map((chapter) => ({
          top: chapter.getBoundingClientRect().top - site.top,
          padding: parseFloat(getComputedStyle(chapter).paddingTop),
        })),
        finish: footerBox.top - site.top + Math.min(38, parseFloat(styles.paddingTop) * .45),
      });

      svg!.setAttribute("height", String(layout.height));
      svg!.setAttribute("viewBox", `0 0 ${site.width} ${layout.height}`);
      path!.setAttribute("d", layout.path);
      start!.setAttribute("d", layout.openingPath);
      length = path!.getTotalLength();
      const openingLength = start!.getTotalLength();
      const count = Math.max(1, Math.min(640, Math.ceil((length - openingLength) / 24)));
      samples = Array.from({ length: count + 1 }, (_, index) => {
        const distance = openingLength + (length - openingLength) * index / count;
        return { y: path!.getPointAtLength(distance).y, length: distance };
      });
      stroke!.setAttribute("stroke-dasharray", `${length} ${length}`);
      syncPosition();
      root!.dataset.journeyReady = "";
    }

    function requestLayout() {
      if (!layoutFrame && mounted) layoutFrame = requestAnimationFrame(measure);
    }

    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(requestLayout);
    for (const element of [root, origin, baseline, footer, ...chapters]) observer?.observe(element);
    window.addEventListener("resize", requestLayout, { passive: true });
    window.addEventListener("scroll", requestScroll, { passive: true });
    window.addEventListener("pageshow", syncPosition);
    document.addEventListener("visibilitychange", syncPosition);
    reduced.addEventListener("change", syncPosition);
    void document.fonts?.ready.then(requestLayout);
    requestLayout();

    return () => {
      mounted = false;
      observer?.disconnect();
      window.removeEventListener("resize", requestLayout);
      window.removeEventListener("scroll", requestScroll);
      window.removeEventListener("pageshow", syncPosition);
      document.removeEventListener("visibilitychange", syncPosition);
      reduced.removeEventListener("change", syncPosition);
      cancelAnimationFrame(scrollFrame);
      cancelAnimationFrame(layoutFrame);
      delete root.dataset.journeyReady;
    };
  }, []);

  return <svg ref={frame} className="scroll-journey" aria-hidden="true" focusable="false" width="100%" height="0">
    <defs>
      <path ref={geometry} id={id} />
      <path ref={opening} />
    </defs>
    <use className="journey-ghost" href={`#${id}`} />
    <g ref={reveal} className="journey-ink">
      <use className="journey-casing" href={`#${id}`} />
      <use className="journey-stroke" href={`#${id}`} />
    </g>
    <g ref={tip} className="journey-head">
      <circle className="journey-halo" r="6.5" />
      <circle className="journey-center" r="1.8" />
    </g>
  </svg>;
}
