"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const prefix = "interactup:v1:";
const eventName = "interactup-local-change";
const fallback = new Map<string, string>();
type Validator<T> = (value: unknown) => value is T;
function subscribe(notify: () => void) {
  window.addEventListener(eventName, notify);
  window.addEventListener("storage", notify);
  return () => {
    window.removeEventListener(eventName, notify);
    window.removeEventListener("storage", notify);
  };
}
function raw(key: string) {
  const full = prefix + key;
  const latest = fallback.get(full);
  if (latest !== undefined) return latest;
  try { return window.localStorage.getItem(full); }
  catch { return null; }
}

function decode<T>(value: string | null, initial: T, validate: Validator<T>): T {
  if (!value) return initial;
  try {
    const parsed: unknown = JSON.parse(value);
    return validate(parsed) ? parsed : initial;
  } catch { return initial; }
}

function writeLocal<T>(key: string, value: T) {
  const full = prefix + key;
  const data = JSON.stringify(value);
  try { window.localStorage.setItem(full, data); fallback.delete(full); }
  catch { fallback.set(full, data); }
  window.dispatchEvent(new Event(eventName));
}
const server = () => null;

export function useLocal<T>(key: string, initial: T, validate: Validator<T>) {
  const read = useCallback(() => raw(key), [key]);
  const value = useSyncExternalStore(subscribe, read, server);
  const data = useMemo(() => decode(value, initial, validate), [value, initial, validate]);
  const set = useCallback((next: T | ((previous: T) => T)) => {
    const current = decode(raw(key), initial, validate);
    writeLocal(key, typeof next === "function" ? (next as (previous: T) => T)(current) : next);
  }, [initial, key, validate]);
  return [data, set] as const;
}

export const isStrings: Validator<string[]> = (item): item is string[] => Array.isArray(item) && item.every((v: unknown) => typeof v === "string");
export function stringsShape<T extends Record<string, string>>(initial: T): Validator<T> {
  return (input): input is T => Boolean(input && typeof input === "object" &&
    Object.keys(initial).every((key) => typeof (input as Record<string, unknown>)[key] === "string"));
}
export const savedKey = "saved";
export const emptySaved: string[] = [];
const activityKinds = ["Speaking", "Market", "Pitch", "Campaign", "Institution", "Table", "Chapter"] as const;
type ActivityKind = (typeof activityKinds)[number];
export type Activity = {
  id: string; date: string; kind: ActivityKind; title: string; summary: string; artifact?: string;
};
export const historyKey = "history";
export const emptyHistory: Activity[] = [];

export const isActivities: Validator<Activity[]> = (value): value is Activity[] => Array.isArray(value) && value.every((entry: unknown) => {
  if (!entry || typeof entry !== "object") return false;
  const item = entry as Record<string, unknown>;
  return typeof item.kind === "string" && activityKinds.includes(item.kind as ActivityKind) &&
    typeof item.id === "string" && typeof item.title === "string" && typeof item.summary === "string" &&
    typeof item.date === "string" && Number.isFinite(Date.parse(item.date)) &&
    (item.artifact === undefined || typeof item.artifact === "string");
});

export function activity(kind: ActivityKind, title: string, summary: string, artifact?: string, id: string = crypto.randomUUID()) {
  const record: Activity = { id, date: new Date().toISOString(), kind, title, summary, artifact };
  const items = decode(raw(historyKey), emptyHistory, isActivities);
  writeLocal(historyKey, [record, ...items.filter((item) => item.id !== id)].slice(0, 150));
  return record;
}

export function exportLocal() {
  const keys = new Set(fallback.keys());
  try { Object.keys(window.localStorage).filter((key) => key.startsWith(prefix)).forEach((key) => keys.add(key)); }
  catch { /* session fallback */ }
  return Object.fromEntries([...keys].map((key) => {
    const name = key.slice(prefix.length);
    const item = raw(name);
    try { return [name, item === null ? null : JSON.parse(item)]; }
    catch { return [name, item]; }
  }));
}

export function clearLocal() {
  try {
    Object.keys(window.localStorage).filter((key) => key.startsWith(prefix)).forEach((key) => window.localStorage.removeItem(key));
  } catch { /* storage unavailable */ }
  fallback.clear();
  window.dispatchEvent(new Event(eventName));
}
