"use client";

import { ArrowRight, Bookmark, Check } from "lucide-react";
import { useEffect, useId, useState, type ReactNode } from "react";
import { destinations, estimate, money } from "../data/official";
import { programmes } from "../data/programmes";
import { activity, emptySaved, isStrings, savedKey, useLocal } from "../lib/local";
import { districtIndex } from "../lib/district-stops";
import { Field } from "./primitives";
import { useDistrictCue, useRoomCue } from "./district-site";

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

function RoomSwap({ value, children }: { value: string | number; children: ReactNode }) {
  const [frame, setFrame] = useState({ value, content: children });
  const [outgoing, setOutgoing] = useState<typeof frame>();
  if (frame.value !== value) {
    setOutgoing(frame);
    setFrame({ value, content: children });
  }
  return <div className="room-swap" aria-live="polite">
    {outgoing && <div key={"out:" + outgoing.value} className="room-content-out" inert aria-hidden="true"
      onAnimationEnd={() => setOutgoing((previous) => previous?.value === outgoing.value ? undefined : previous)}>
      {outgoing.content}
    </div>}
    <div className="room-content-change" key={value}>{children}</div>
  </div>;
}

function RoomAction({ stop, title, onClick }: { stop: number; title: string; onClick: () => void }) {
  return <button type="button" className="district-action" data-world-control={stop} onClick={onClick}>{title}<ArrowRight size={17} aria-hidden /></button>;
}

function SpeakingEntry() {
  return <div className="room-interaction">
    <p className="room-prompt">Practise with the live microphone meter and save a Voice Receipt.</p>
    <a className="district-action" href="/experiences/speak/" data-world-control={districtIndex.arena}>
      Open Speaking Arena <ArrowRight size={17} aria-hidden />
    </a>
  </div>;
}

function DelhiRoute() {
  const [stop, setStop] = useState(-1);
  const [students, setStudents] = useState("20");
  const [days, setDays] = useState("2");
  const setCue = useDistrictCue();
  const budgetId = useId();
  const budget = estimate(Number(students), Number(days));
  useEffect(() => setCue(districtIndex.immersion, stop), [stop, setCue]);
  return <div className="room-interaction">
    <div className="room-options" role="group" aria-label="Delhi landmarks">
      {destinations.slice(0, 3).map(([name], index) => <button key={name} type="button" aria-pressed={index === stop} onClick={() => setStop(index)}>{name}</button>)}
    </div>
    <RoomSwap value={stop}><p className="room-prompt">{stop < 0 ? "Choose a landmark for a closer look." : destinations[stop][1]}</p></RoomSwap>
    <div className="room-inputs">
      <Field label="Students"><input type="number" min="20" value={students} onChange={(event) => setStudents(event.target.value)} /></Field>
      <Field label="Days"><select value={days} onChange={(event) => setDays(event.target.value)}>{[2,3,4,5,6,7].map((n) => <option key={n}>{n}</option>)}</select></Field>
      <div><span id={budgetId}>Starting estimate</span><output aria-labelledby={budgetId}>{budget ? money(budget.total) : "20+ students"}</output></div>
    </div>
    <button className="room-button" type="button" disabled={stop < 0} onClick={() => setStop(-1)}>Show all landmarks</button>
    <RoomAction stop={districtIndex.immersion} title="View next landmark" onClick={() => setStop((stop + 1) % 3)} />
    <a className="district-secondary" href={`/institutions/?cohort=${budget ? students : 20}&days=${days}`}>Build a cohort itinerary <ArrowRight size={15} aria-hidden /></a>
  </div>;
}

function CampusCircle() {
  const [turn, setTurn] = useState(0);
  const [complete, setComplete] = useState(false);
  const setCue = useDistrictCue();
  useEffect(() => setCue(districtIndex.campus, complete ? 3 : turn), [turn, complete, setCue]);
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
    <RoomSwap value={complete ? "complete" : turn}><p className="room-prompt">{complete ? "Three turns saved to Growth Passport." : circlePrompts[turn]}</p></RoomSwap>
    <RoomAction stop={districtIndex.campus} title={complete ? "Start another circle" : turn === 2 ? "Finish and save circle" : "Pass to the next seat"} onClick={advance} />
  </div>;
}

function WorkshopBrief() {
  const roomCue = useRoomCue(districtIndex.workshop);
  const index = typeof roomCue === "number" ? roomCue % briefs.length : 0;
  const [savedFor, setSavedFor] = useState<number | null>(null);
  const setCue = useDistrictCue();
  const brief = briefs[index];
  const saved = savedFor === index;
  return <div className="room-interaction">
    <RoomSwap value={index}><div className="room-status"><span>Campaign brief · 0{index + 1} / 0{briefs.length}</span><strong>{brief.label}</strong></div>
    <p className="room-prompt">{brief.challenge}</p>
    <p className="room-feedback">Concept · {brief.concept}</p></RoomSwap>
    <RoomAction stop={districtIndex.workshop} title="Swap campaign brief" onClick={() => setCue(districtIndex.workshop, (index + 1) % briefs.length)} />
    <button type="button" className="room-button" disabled={saved} onClick={() => {
      activity("Campaign", brief.label, brief.challenge, brief.concept);
      setSavedFor(index);
    }}>{saved ? "Concept saved" : "Save concept to Growth Passport"}</button>
  </div>;
}

function LibraryShelf() {
  const roomCue = useRoomCue(districtIndex.library);
  const index = typeof roomCue === "number" ? roomCue % programmes.length : 0;
  const setCue = useDistrictCue();
  const [saved, setSaved] = useLocal(savedKey, emptySaved, isStrings);
  const programme = programmes[index];
  const pinned = saved.includes(programme.slug);
  return <div className="room-interaction">
    <RoomSwap value={programme.slug}><div className="room-status"><span>Programme {index + 1} / {programmes.length}</span><strong>{programme.format}</strong></div>
    <a className="room-prompt" href={`/programmes/${programme.slug}/`}>{programme.name}</a>
    <p className="room-feedback">{programme.description}</p></RoomSwap>
    <RoomAction stop={districtIndex.library} title="Browse next programme" onClick={() => setCue(districtIndex.library, (index + 1) % programmes.length)} />
    <button className="room-button" type="button" aria-pressed={pinned} onClick={() => setSaved((prior) => pinned ? prior.filter((slug) => slug !== programme.slug) : [...prior, programme.slug])}>
      {pinned ? <Check size={15} aria-hidden /> : <Bookmark size={15} aria-hidden />}{pinned ? "Programme saved" : "Save programme"}
    </button>
  </div>;
}

function WelcomeGuide() {
  const [index, setIndex] = useState(0);
  const setCue = useDistrictCue();
  const entry = entryPoints[index];
  useEffect(() => setCue(districtIndex.welcome, index), [index, setCue]);
  return <div className="room-interaction welcome-compact">
    <div className="welcome-segmented" role="group" aria-label="Find a way in">
      {entryPoints.map(({ audience }, i) => <button key={audience} type="button" aria-pressed={index === i} onClick={() => setIndex(i)}>{audience}</button>)}
    </div>
    <RoomSwap value={entry.audience}><p className="room-prompt">{entry.suggestion}</p></RoomSwap>
    <div className="welcome-actions">
      <a className="district-action" href={entry.href}>{entry.action}<ArrowRight size={16} aria-hidden /></a>
      <button type="button" className="room-button" data-world-control={districtIndex.welcome} onClick={() => setIndex((index + 1) % entryPoints.length)}>Switch visitor profile</button>
    </div>
  </div>;
}

export const roomInteractions = { arena: SpeakingEntry, immersion: DelhiRoute, campus: CampusCircle, workshop: WorkshopBrief, library: LibraryShelf, welcome: WelcomeGuide } as const;
