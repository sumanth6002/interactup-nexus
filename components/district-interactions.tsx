"use client";

import { ArrowRight, Bookmark, Check, Clock3 } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { destinations, estimate, money } from "../data/official";
import { programmes } from "../data/programmes";
import { activity, emptySaved, isStrings, savedKey, useLocal } from "../lib/local";
import { topics } from "../lib/prompts";
import { clockText } from "../lib/timer";
import { Field } from "./primitives";
import { useDistrictCue } from "./district-site";

const duration = 30;
const circlePrompts = [
  "What would make it easier to ask for help on campus?",
  "Which problem should a small student team try to solve?",
  "What idea from this discussion could you test this week?",
];
const briefs = [
  { label: "Campus event", challenge: "Get first-year students to a peer practice session.", concept: "One skill. One hour. Bring a friend." },
  { label: "Local maker", challenge: "Give shoppers a reason to stop at an artisan’s stall.", concept: "Meet the maker. See how it’s made." },
  { label: "Reuse drive", challenge: "Help a campus swap useful supplies before term ends.", concept: "Give your old supplies a second semester." },
];
const entryPoints = [
  { audience: "Students", suggestion: "Start with weekly speaking practice or explore a campus chapter.", href: "/programmes/student-community/", action: "Explore student programmes" },
  { audience: "Professionals", suggestion: "Find peer practice, workshops and ways to contribute your experience.", href: "/programmes/professionals/", action: "Explore professional programmes" },
  { audience: "Institutions", suggestion: "Build a starting itinerary for a faculty-led Delhi cohort.", href: "/institutions/", action: "Open Institution Studio" },
];

function RoomAction({ stop, title, onClick }: { stop: number; title: string; onClick: () => void }) {
  return <button type="button" className="district-action" data-world-control={stop} onClick={onClick}>{title}<ArrowRight size={17} aria-hidden /></button>;
}

function SpeakingDrill() {
  const round = topics.Reflection;
  const [topic, setTopic] = useState(0);
  const [started, setStarted] = useState<number | null>(null);
  const [left, setLeft] = useState(duration);
  const [completed, setCompleted] = useState(false);
  const setCue = useDistrictCue();
  const running = started !== null && left > 0 && !completed;
  useEffect(() => {
    if (started === null || completed) return;
    const interval = window.setInterval(() => {
      const remaining = Math.max(0, duration - Math.floor((Date.now() - started) / 1000));
      setLeft(remaining);
      if (remaining === 0) window.clearInterval(interval);
    }, 180);
    return () => window.clearInterval(interval);
  }, [started, completed]);
  useEffect(() => setCue(1, running ? 1 : completed || left === 0 ? 2 : 0), [running, completed, left, setCue]);

  function run() {
    if (started === null || completed) {
      setLeft(duration);
      setCompleted(false);
      setStarted(Date.now());
      return;
    }
    const seconds = Math.min(duration, Math.floor((Date.now() - started) / 1000));
    activity("Speaking", round[topic], `Completed a timer-only district drill in ${seconds} seconds.`);
    setCompleted(true);
  }

  return <div className="room-interaction">
    <div className="room-status"><span>Speak to this prompt</span><time><Clock3 size={14} aria-hidden />{clockText(left)}</time></div>
    <p className="room-prompt">{round[topic]}</p>
    <RoomAction stop={1} title={completed ? "Practise again" : started === null ? "Start 30-second drill" : left === 0 ? "Save drill" : "Finish and save"} onClick={run} />
    <button type="button" className="room-button" disabled={running} onClick={() => {
      setStarted(null); setCompleted(false); setLeft(duration); setTopic((topic + 1) % round.length);
    }}>New prompt</button>
    <p className="room-feedback" aria-live="polite">{completed ? "Drill saved to Growth Passport." : left === 0 ? "Time’s up. Save your drill." : "Timer only. The app does not use your microphone."}</p>
  </div>;
}

function DelhiRoute() {
  const [stop, setStop] = useState(0);
  const [students, setStudents] = useState("20");
  const [days, setDays] = useState("2");
  const setCue = useDistrictCue();
  const budgetId = useId();
  const budget = estimate(Number(students), Number(days));
  useEffect(() => setCue(2, stop), [stop, setCue]);
  return <div className="room-interaction">
    <div className="room-options" role="group" aria-label="Delhi route">
      {destinations.slice(0, 3).map(([name], index) => <button key={name} type="button" aria-pressed={index === stop} onClick={() => setStop(index)}>{name}</button>)}
    </div>
    <p className="room-prompt" aria-live="polite">{destinations[stop][1]}</p>
    <div className="room-inputs">
      <Field label="Students"><input type="number" min="20" value={students} onChange={(event) => setStudents(event.target.value)} /></Field>
      <Field label="Days"><select value={days} onChange={(event) => setDays(event.target.value)}>{[2,3,4,5,6,7].map((n) => <option key={n}>{n}</option>)}</select></Field>
      <div><span id={budgetId}>Starting estimate</span><output aria-labelledby={budgetId}>{budget ? money(budget.total) : "20+ students"}</output></div>
    </div>
    <RoomAction stop={2} title="Visit next landmark" onClick={() => setStop((stop + 1) % 3)} />
    <a className="district-secondary" href={`/institutions/?cohort=${budget ? students : 20}&days=${days}`}>Use this estimate in the studio <ArrowRight size={15} aria-hidden /></a>
  </div>;
}

function CampusCircle() {
  const [turn, setTurn] = useState(0);
  const [complete, setComplete] = useState(false);
  const setCue = useDistrictCue();
  useEffect(() => setCue(3, complete ? 3 : turn), [turn, complete, setCue]);
  function advance() {
    if (complete) {
      setComplete(false);
      setTurn(0);
    } else if (turn === circlePrompts.length - 1) {
      activity("Table", "Campus Commons circle", "Completed three peer discussion turns in the district.", circlePrompts.join("\n"));
      setComplete(true);
    } else setTurn(turn + 1);
  }
  return <div className="room-interaction">
    <div className="room-status"><span>{complete ? "Circle complete" : "Speaker " + (turn + 1) + " of " + circlePrompts.length}</span></div>
    <p className="room-prompt" aria-live="polite">{complete ? "Three turns saved to Growth Passport." : circlePrompts[turn]}</p>
    <RoomAction stop={3} title={complete ? "Start another circle" : turn === 2 ? "Finish and save circle" : "Pass to the next seat"} onClick={advance} />
  </div>;
}

function WorkshopBrief() {
  const [index, setIndex] = useState(0);
  const [saved, setSaved] = useState(false);
  const setCue = useDistrictCue();
  const brief = briefs[index];
  useEffect(() => setCue(4, index), [index, setCue]);
  return <div className="room-interaction">
    <div className="room-status"><span>Campaign brief</span><strong>{brief.label}</strong></div>
    <p className="room-prompt" aria-live="polite">{brief.challenge}</p>
    <p className="room-feedback">Concept · {brief.concept}</p>
    <RoomAction stop={4} title="Swap campaign brief" onClick={() => { setIndex((index + 1) % briefs.length); setSaved(false); }} />
    <button type="button" className="room-button" disabled={saved} onClick={() => {
      activity("Campaign", brief.label, brief.challenge, brief.concept);
      setSaved(true);
    }}>{saved ? "Concept saved" : "Save concept to Growth Passport"}</button>
  </div>;
}

function LibraryShelf() {
  const [index, setIndex] = useState(0);
  const [saved, setSaved] = useLocal(savedKey, emptySaved, isStrings);
  const programme = programmes[index];
  const pinned = saved.includes(programme.slug);
  return <div className="room-interaction">
    <div className="room-status"><span>Programme {index + 1} / {programmes.length}</span></div>
    <a className="room-prompt" href={`/programmes/${programme.slug}/`} aria-live="polite">{programme.name}</a>
    <p className="room-feedback">{programme.description}</p>
    <RoomAction stop={5} title="Browse next programme" onClick={() => setIndex((index + 1) % programmes.length)} />
    <button className="room-button" type="button" aria-pressed={pinned} onClick={() => setSaved((prior) => pinned ? prior.filter((slug) => slug !== programme.slug) : [...prior, programme.slug])}>
      {pinned ? <Check size={15} aria-hidden /> : <Bookmark size={15} aria-hidden />}{pinned ? "Programme saved" : "Save programme"}
    </button>
  </div>;
}

function WelcomeGuide() {
  const [index, setIndex] = useState(0);
  const setCue = useDistrictCue();
  const entry = entryPoints[index];
  useEffect(() => setCue(6, index), [index, setCue]);
  return <div className="room-interaction">
    <div className="room-options" role="group" aria-label="Find a way in">
      {entryPoints.map(({ audience }, i) => <button key={audience} type="button" aria-pressed={index === i} onClick={() => setIndex(i)}>{audience}</button>)}
    </div>
    <p className="room-prompt" aria-live="polite">{entry.suggestion}</p>
    <RoomAction stop={6} title="Switch visitor profile" onClick={() => setIndex((index + 1) % entryPoints.length)} />
    <a className="district-secondary" href={entry.href}>{entry.action}<ArrowRight size={15} aria-hidden /></a>
  </div>;
}

export const roomInteractions = [SpeakingDrill, DelhiRoute, CampusCircle, WorkshopBrief, LibraryShelf, WelcomeGuide] as const;
