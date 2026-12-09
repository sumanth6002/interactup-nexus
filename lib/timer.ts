"use client";

import { useEffect, useState } from "react";

export function useTimer(seconds: number) {
  const [clock, setClock] = useState({ left: seconds * 1000, until: 0, started: false });
  const { until } = clock;
  useEffect(() => {
    if (!until) return;
    const tick = () => {
      const left = Math.max(0, until - Date.now());
      setClock((previous) => previous.until === until ? { ...previous, left, until: left ? until : 0 } : previous);
    };
    const interval = window.setInterval(tick, 160);
    return () => window.clearInterval(interval);
  }, [until]);
  return {
    left: Math.ceil(clock.left / 1000),
    running: Boolean(until),
    ended: clock.started && !clock.left,
    start: () => setClock((previous) => {
      const left = previous.started && previous.left ? previous.left : seconds * 1000;
      return { left, until: Date.now() + left, started: true };
    }),
    pause: () => setClock((previous) => previous.until ? { ...previous, left: Math.max(0, previous.until - Date.now()), until: 0 } : previous),
    reset: (duration = seconds) => setClock({ left: duration * 1000, until: 0, started: false }),
  };
}
export function clockText(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
