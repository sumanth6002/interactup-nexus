"use client";

import { useSyncExternalStore } from "react";
import { competitions } from "../data/official";
import { Action } from "./primitives";

const minute = 60_000;
const publishedTime = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata",
});
function subscribeToTime(check: () => void) {
  const timer = window.setInterval(check, minute);
  document.addEventListener("visibilitychange", check);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", check);
  };
}
const timeSnapshot = () => Math.floor(Date.now() / minute) * minute;
const beforeHydration = () => null;

export function CompetitionList() {
  const now = useSyncExternalStore<number | null>(subscribeToTime, timeSnapshot, beforeHydration);
  const listings = now === null ? competitions : competitions.filter(({ closes }) => Date.parse(closes) > now);
  const past = now === null ? [] : competitions.filter(({ closes }) => Date.parse(closes) <= now);

  return (
    <section className="wrap content stack" aria-labelledby="competition-heading">
      <h2 id="competition-heading">Competitions on Unstop</h2>
      <p>Deadlines are shown in India Standard Time. Check Unstop for the latest eligibility, dates and application status.</p>
      {listings.length ? <ul className="opportunity-list">{listings.map(({ name, subject, description, closes, href }) =>
        <li className="panel stack" key={href}>
          <p className="section-mark">{subject}</p><h3>{name}</h3><p>{description}</p>
          <p className="note">Published deadline <time dateTime={closes}>{publishedTime.format(new Date(closes))} IST</time></p>
          <Action href={href} kind="outline" external>{now === null ? "View on Unstop" : "Apply on Unstop"} <span className="sr-only">for {name}</span></Action>
        </li>)}</ul> : <p>These published application windows have closed. Look for new events through the official channels below.</p>}
      {past.length > 0 && <details className="opportunity-archive"><summary>Past application windows</summary>
        <ul>{past.map(({ name, href }) => <li key={href}><a className="text-link" href={href}>{name}</a></li>)}</ul>
      </details>}
    </section>
  );
}
