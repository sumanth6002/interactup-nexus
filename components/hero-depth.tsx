"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function HeroDepth({ children }: { children: ReactNode }) {
  const art = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const visual = art.current;
    const hero = visual?.closest<HTMLElement>(".hero-wrap");
    if (!visual || !hero) return;
    const preference = matchMedia("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)");
    let frame = 0;
    let pointer = { x: 0, y: 0 };

    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      hero?.style.removeProperty("--hero-x");
      hero?.style.removeProperty("--hero-y");
    }

    function move(event: PointerEvent) {
      if (!preference.matches || document.hidden || event.pointerType !== "mouse") return;
      pointer = { x: event.clientX, y: event.clientY };
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!hero) return;
        const bounds = hero.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        const x = (pointer.x - bounds.left) / bounds.width * 2 - 1;
        const y = (pointer.y - bounds.top) / bounds.height * 2 - 1;
        hero.style.setProperty("--hero-x", Math.max(-1, Math.min(1, x)).toFixed(3));
        hero.style.setProperty("--hero-y", Math.max(-1, Math.min(1, y)).toFixed(3));
      });
    }

    hero.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerleave", reset);
    preference.addEventListener("change", reset);
    document.addEventListener("visibilitychange", reset);
    return () => {
      reset();
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", reset);
      preference.removeEventListener("change", reset);
      document.removeEventListener("visibilitychange", reset);
    };
  }, []);

  return <div ref={art} className="hero-visual" data-artwork="cover"><div className="hero-depth">{children}</div></div>;
}
