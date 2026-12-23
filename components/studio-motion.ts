"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, type RefObject } from "react";

const ease = "cubic-bezier(.22,.73,.25,1)";
const order = ["district", "programmes", "stories", "colleges", "brands"];
const arrivals = {
  district: { distance: .55, drop: 9 },
  programmes: { distance: 1, drop: 6 },
  stories: { distance: .63, drop: 13 },
  colleges: { distance: .72, drop: 8 },
  brands: { distance: 1, drop: 4 },
} as const;

export function studioDestination(path: string) {
  if (path === "/") return "district";
  const section = path.split("/")[1];
  if (section === "programmes" || section === "pathways") return "programmes";
  if (section === "stories" || section === "opportunities") return "stories";
  if (section === "colleges") return "colleges";
  if (section === "partners") return "brands";
  return null;
}

function shouldTravel(from: string, to: string) {
  const source = studioDestination(from);
  const destination = studioDestination(to);
  return source !== null && destination !== null && source !== destination;
}

function signOfTravel(from: string, to: string) {
  return Math.sign(order.indexOf(studioDestination(to)!) - order.indexOf(studioDestination(from)!));
}

function stage(main: HTMLElement | null) {
  const intro = main?.querySelector<HTMLElement>(".district-introduction");
  if (intro && (main?.closest("[data-intro]") || intro.getBoundingClientRect().bottom > window.innerHeight * .8)) return intro;
  const station = main?.querySelector<HTMLElement>(".district-chapter[data-current] .district-chapter-grid");
  if (station) return station;
  const sections = main?.querySelectorAll<HTMLElement>(".editorial-hero, .editorial-section, .directory-group");
  return Array.from(sections ?? []).find((section) => {
    const box = section.getBoundingClientRect();
    return box.bottom > 80 && box.top < window.innerHeight;
  }) ?? main?.querySelector<HTMLElement>(":scope > .world-workspace");
}

function stageElements(node: HTMLElement) {
  // Keep the station panel fixed to the viewport during route animations.
  return node.matches(".district-chapter-grid") ? node.querySelectorAll(".district-heading, .district-panel") : [node];
}

function mark(element: HTMLElement | null, attribute: string, value?: string) {
  if (value === undefined) element?.removeAttribute(attribute);
  else element?.setAttribute(attribute, value);
}

function readElement<T extends HTMLElement>(ref: RefObject<T | null>) {
  return ref.current;
}

export function useStudioMotion(
  pathname: string, main: RefObject<HTMLElement | null>,
  shell: RefObject<HTMLDivElement | null>, guides: RefObject<HTMLElement | null>,
) {
  const current = useRef(pathname);
  const requested = useRef<string | null>(null);
  const hover = useRef<string | null>(null);
  const delay = useRef(0);
  const recovery = useRef(0);
  const active = useRef<Animation[]>([]);

  const positionIndicator = useCallback(() => {
    const nav = readElement(guides);
    if (!nav) return;
    const key = studioDestination(requested.current ?? hover.current ?? current.current);
    const label = key ? nav.querySelector('[data-destination="' + key + '"] > span')?.getBoundingClientRect() : null;
    if (label?.width) {
      nav.style.setProperty("--guide-x", label.left - nav.getBoundingClientRect().left + "px");
      nav.style.setProperty("--guide-length", label.width + "px");
      mark(nav, "data-rail-visible", "");
    } else {
      mark(nav, "data-rail-visible");
    }
    mark(nav, "data-rail-ready", "");
  }, [guides]);

  const clearAnimations = useCallback(() => {
    active.current.forEach((animation) => animation.cancel());
    active.current = [];
    mark(readElement(shell), "data-route-phase");
  }, [shell]);

  const cancel = useCallback(() => {
    window.clearTimeout(delay.current);
    window.clearTimeout(recovery.current);
    delay.current = recovery.current = 0;
    requested.current = null;
    hover.current = null;
    clearAnimations();
    mark(readElement(shell), "data-route-target");
    positionIndicator();
  }, [clearAnimations, positionIndicator, shell]);

  const playExit = useCallback((from: string, to: string) => {
    const node = stage(readElement(main));
    const source = readElement(shell);
    if (!node || !source) return;
    mark(source, "data-route-phase", "leaving");
    const distance = signOfTravel(from, to) * (matchMedia("(max-width: 760px)").matches ? 9 : 19);
    for (const element of stageElements(node)) {
      active.current.push(element.animate(
        [{ translate: "0 0", scale: "1", opacity: 1 }, { translate: -distance + "px 6px", scale: ".988", opacity: .69 }],
        { duration: 150, easing: "cubic-bezier(.45,0,.62,1)", fill: "forwards" },
      ));
    }
  }, [main, shell]);

  function navigate(to: string, perform: () => void) {
    cancel();
    if (to === current.current) {
      perform();
      return;
    }
    requested.current = to;
    positionIndicator();
    mark(shell.current, "data-route-target", studioDestination(to) ?? "");
    if (!shouldTravel(current.current, to) || matchMedia("(prefers-reduced-motion: reduce)").matches ||
        !stage(main.current)?.animate || shell.current?.hasAttribute("data-overview")) {
      perform();
    } else {
      playExit(current.current, to);
      delay.current = window.setTimeout(() => {
        delay.current = 0;
        perform();
      }, 115);
    }
    // Slow requests can keep showing usable source content while the router resolves.
    recovery.current = window.setTimeout(cancel, 1600);
  }

  useLayoutEffect(() => {
    const from = current.current;
    current.current = pathname;
    if (from === pathname) {
      positionIndicator();
      return;
    }
    const newerRequest = requested.current && requested.current.replace(/\/$/, "") !== pathname.replace(/\/$/, "") && delay.current;
    if (!newerRequest) cancel();
    if (newerRequest || !shouldTravel(from, pathname) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const source = shell.current;
    const panel = stage(main.current);
    if (!source || !panel?.animate) return;
    mark(source, "data-route-phase", "entering");
    const arrival = arrivals[studioDestination(pathname) as keyof typeof arrivals];
    const distance = signOfTravel(from, pathname) * arrival.distance * (matchMedia("(max-width: 760px)").matches ? 12 : 28);
    const hero = panel.querySelector(".editorial-hero-copy");
    const parts = hero ? [...hero.children, ...panel.querySelectorAll(".editorial-plate")] : [];
    for (const element of stageElements(panel)) {
      active.current.push(element.animate(
        [{ translate: distance + "px " + arrival.drop + "px", scale: ".991", opacity: .76 }, { translate: "0 0", scale: "1", opacity: 1 }],
        { duration: 445, easing: ease },
      ));
    }
    parts.forEach((part, index) => {
      const object = part.classList.contains("editorial-plate");
      active.current.push(part.animate(
        [{ translate: object ? distance * .55 + "px 8px" : "0 12px", opacity: .6 }, { translate: "0 0", opacity: 1 }],
        { duration: 400, delay: 30 + 33 * index, easing: ease, fill: "backwards" },
      ));
    });
    const finish = active.current.at(-1);
    void finish?.finished.then(() => {
      if (source.getAttribute("data-route-phase") === "entering") mark(source, "data-route-phase");
      active.current = [];
    }).catch(() => {});
  }, [cancel, main, pathname, positionIndicator, shell]);

  useEffect(() => {
    const nav = guides.current;
    const observer = new ResizeObserver(positionIndicator);
    if (nav) {
      observer.observe(nav);
      nav.querySelectorAll("a").forEach((link) => observer.observe(link));
    }
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function restore() {
      cancel();
      const to = location.pathname;
      if (shouldTravel(current.current, to)) {
        requested.current = to;
        positionIndicator();
        if (!reduced.matches) playExit(current.current, to);
        recovery.current = window.setTimeout(cancel, 1600);
      }
    }
    reduced.addEventListener("change", clearAnimations);
    window.addEventListener("popstate", restore);
    return () => {
      window.removeEventListener("popstate", restore);
      reduced.removeEventListener("change", clearAnimations);
      observer.disconnect();
      cancel();
    };
  }, [cancel, clearAnimations, guides, playExit, positionIndicator]);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || typeof IntersectionObserver === "undefined") return;
    const sections = main.current?.querySelectorAll<HTMLElement>(".editorial-section, .directory-group");
    const observer = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
          target.animate?.([{ translate: "0 10px", opacity: .83 }, { translate: "0 0", opacity: 1 }], { duration: 430, easing: ease });
      }
    }, { threshold: .08 });
    sections?.forEach((section) => {
      if (section.getBoundingClientRect().top > window.innerHeight) observer.observe(section);
    });
    return () => observer.disconnect();
  }, [main, pathname]);

  return {
    navigate,
    cancel,
    preview: (path: string | null) => {
      hover.current = path;
      positionIndicator();
    },
  };
}
