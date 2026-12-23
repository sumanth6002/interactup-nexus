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
const scheduled = competitions.filter((item) => !("scheduleDisputed" in item));
const disputed = competitions.filter((item) => "scheduleDisputed" in item);

export function CompetitionList() {
  const now = useSyncExternalStore<number | null>(subscribeToTime, timeSnapshot, beforeHydration);
  const listings = now === null ? scheduled : scheduled.filter(({ closes }) => Date.parse(closes) > now);
  const past = now === null ? [] : scheduled.filter(({ closes }) => Date.parse(closes) <= now);

  return <section className="wrap editorial-section" aria-labelledby="competition-heading">
    <div className="editorial-section-lead"><h2 id="competition-heading">Application windows</h2><p>Dates are in India Standard Time. Check the original listing for status and eligibility.</p></div>
    {listings.length ? <ul className="event-index">
      {listings.map(({ name, subject, description, closes, href }) => <li key={href}>
        <div><p className="editorial-kicker">{subject}</p><h3>{name}</h3><p>{description}</p></div>
        <div><p className="event-deadline"><time dateTime={closes}>{publishedTime.format(new Date(closes))} IST</time></p>
          <Action href={href} kind="text" external>{now === null ? "View on Unstop" : "Apply on Unstop"} <span className="sr-only">for {name}</span></Action></div>
      </li>)}
    </ul> : <p>These published application windows have closed.</p>}
    {past.length > 0 && <details className="opportunity-archive"><summary>Past application windows</summary>
      <ul>{past.map(({ name, href }) => <li key={href}><a className="text-link" href={href}>{name}</a></li>)}</ul>
    </details>}
    {disputed.map(({ name, story, href }) => <p key={href} className="event-schedule-note">
      <a href={story}>{name}</a> · InteractUp’s published event and registration dates differ. Check the sources for the latest schedule.
    </p>)}
  </section>;
}
