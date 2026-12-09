"use client";

import { useEffect } from "react";

export function ArtworkMotion() {
  useEffect(() => {
    const scenes = Array.from(document.querySelectorAll<HTMLElement>("[data-artwork]"));
    if (!scenes.length) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const nearby = new Set<HTMLElement>();
    const last = new Map<HTMLElement, number>();
    let frame = 0;

    function paint() {
      frame = 0;
      if (reduced.matches || document.hidden) return;
      const viewport = window.innerHeight;
      const scroll = window.scrollY;
      // Read every scene before writing styles so a single frame needs one layout.
      const measurements = [...nearby].map((scene) => {
        const bounds = scene.getBoundingClientRect();
        const height = Math.min(bounds.height, viewport);
        let amount = (viewport * .94 - bounds.top) / (viewport * .57 + height * .19);
        if (scene.dataset.artwork === "cover") {
          const introTop = scene.closest(".hero")?.getBoundingClientRect().top;
          amount = (introTop === undefined ? scroll : -introTop) / Math.min(560, viewport * .72);
        }
        if (scene.dataset.artwork === "photo") amount = (viewport * .97 - bounds.top) / (viewport * .75 + height * .27);
        return { scene, progress: Math.round(Math.min(1, Math.max(0, amount)) * 1000) / 1000 };
      });
      for (const { scene, progress } of measurements) {
        if (last.get(scene) === progress) continue;
        last.set(scene, progress);
        scene.style.setProperty("--art-progress", String(progress));
        scene.dataset.artworkActive = "";
      }
    }

    function schedule() {
      if (!frame && !reduced.matches && !document.hidden && nearby.size) frame = requestAnimationFrame(paint);
    }

    function syncPreference() {
      if (reduced.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        for (const scene of scenes) {
          delete scene.dataset.artworkActive;
          scene.style.removeProperty("--art-progress");
        }
        last.clear();
      } else schedule();
    }

    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const scene = entry.target as HTMLElement;
        if (entry.isIntersecting) nearby.add(scene);
        else nearby.delete(scene);
      }
      schedule();
    }, { rootMargin: "12% 0px" });
    for (const scene of scenes) {
      if (observer) observer.observe(scene);
      else nearby.add(scene);
    }

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("pageshow", schedule);
    document.addEventListener("visibilitychange", schedule);
    reduced.addEventListener("change", syncPreference);
    schedule();

    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pageshow", schedule);
      document.removeEventListener("visibilitychange", schedule);
      reduced.removeEventListener("change", syncPreference);
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
