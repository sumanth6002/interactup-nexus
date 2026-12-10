"use client";

import { districtIndex } from "../lib/district-stops";
import { useCallback, useEffect, useRef, useState } from "react";
import { Field, Note, Ribbon } from "./primitives";
import { saveAs } from "../lib/exports";
import { activity, stringsShape, useLocal } from "../lib/local";
import { randomDifferent } from "../lib/prompts";
import { clockText, useTimer } from "../lib/timer";
import { useDistrictCue } from "./district-site";

const briefs = ["Make it easier for students to borrow infrequently used equipment.", "Create a first paid opportunity for independent campus artists.", "Help commuters make better use of the 15 minutes before their train."];
const initial = { brief: "", problem: "", audience: "", solution: "", value: "", model: "", difference: "", ask: "" };
const validPitch = stringsShape(initial);
const fields = [
  ["problem", "Problem", "What does someone struggle with today?"],
  ["audience", "Target audience", "Who feels the problem most often?"],
  ["solution", "Solution", "What could they actually use or do?"],
  ["value", "Value proposition", "What measurable change would it create for them?"],
  ["model", "Business model", "Who pays, what do they pay for, and how often?"],
  ["difference", "Differentiation", "What do people use today? Where is your approach different?"],
  ["ask", "Call to action", "What specific next step do you want from the audience?"],
] as const;

export function Pitch() {
  const [draft, setDraft] = useLocal("pitch", initial, validPitch);
  const [slide, setSlide] = useState(0);
  const setCue = useDistrictCue();
  useEffect(() => setCue(districtIndex.workshop, slide % 3), [slide, setCue]);
  const [duration, setDuration] = useState(120);
  const [fullscreen, setFullscreen] = useState(false);
  const [message, setMessage] = useState("");
  const stage = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const timer = useTimer(duration);
  const [key, label, prompt] = fields[slide];
  const hasDraft = Boolean(draft.brief.trim() || fields.some(([field]) => draft[field].trim()));
  function update(key: keyof typeof initial, value: string) { setDraft((current) => ({ ...current, [key]: value })); }

  function save(download = false) {
    const outline = ["INTERACTUP / BUSINESS PITCH STUDIO", draft.brief || "Untitled business pitch", ...fields.map(([field, title]) => `${title}\n${draft[field] || "To develop"}`)].join("\n\n");
    activity("Pitch", draft.brief || "Business pitch draft", `${fields.filter(([key]) => draft[key].trim()).length} of ${fields.length} pitch beats drafted.`, outline, "pitch-draft");
    if (download) saveAs("interactup-pitch.txt", outline);
    setMessage(download ? "Pitch downloaded and added to your Passport." : "Pitch added to your Passport.");
  }

  function open() {
    const element = stage.current;
    if (!element) return;
    setFullscreen(true);
    element.focus();
    if (element.requestFullscreen) void element.requestFullscreen().catch(() => {});
  }
  const closePresentation = useCallback(() => {
    setFullscreen(false);
    requestAnimationFrame(() => trigger.current?.focus());
  }, []);

  function exit() {
    closePresentation();
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
  }
  useEffect(() => {
    if (!fullscreen) return;
    function closeWhenNativeExits() { if (!document.fullscreenElement) closePresentation(); }
    function onEscape(event: KeyboardEvent) { if (event.key === "Escape") closeWhenNativeExits(); }
    document.addEventListener("fullscreenchange", closeWhenNativeExits);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("fullscreenchange", closeWhenNativeExits);
      document.removeEventListener("keydown", onEscape);
    };
  }, [fullscreen, closePresentation]);

  return <div className="wrap content tool-layout">
    <section className="panel stack"><h2>Build your outline.</h2><Note>Draft edits are saved in this browser.</Note>
      <Field label="Business brief"><textarea maxLength={220} value={draft.brief} onChange={(event) => update("brief", event.target.value)} /></Field>
      <button className="action action--outline" onClick={() => update("brief", randomDifferent(briefs, draft.brief))}>Try a new brief</button>
      {fields.map(([field, label, hint], index) => <Field key={field} label={label}><textarea maxLength={850} placeholder={hint} value={draft[field]} onFocus={() => setSlide(index)} onChange={(e) => { update(field, e.target.value); setSlide(index); }} /></Field>)}
      <div className="actions"><button className="action action--primary" disabled={!hasDraft} onClick={() => save()}>Add draft to Passport</button><button className="action action--outline" disabled={!hasDraft} onClick={() => save(true)}>Download pitch summary</button></div><p role="status">{message}</p>
    </section>
    <div className="stack">
      <section ref={stage} tabIndex={-1} className={fullscreen ? "teleprompter is-presenting" : "teleprompter"} aria-label="Presentation preview">
        <div className="mono">PITCH BEAT {slide + 1} / {fields.length}</div><h2>{label}</h2><blockquote>{draft[key] || prompt}</blockquote><Ribbon fine />
        <div className="actions"><button className="action action--outline" onClick={() => setSlide((slide + fields.length - 1) % fields.length)}>Previous beat</button><button className="action action--butter" data-world-control={fullscreen ? undefined : districtIndex.workshop} onClick={() => setSlide((slide + 1) % fields.length)}>Next beat</button>
          {fullscreen ? <button className="action action--outline" onClick={exit}>Exit presentation</button> : <button className="action action--outline" ref={trigger} onClick={open}>Full-screen presentation</button>}</div>
      </section>
      <section className="panel stack"><h3>Rehearse against the clock</h3><div className="timelabel">{clockText(timer.left)}</div><p role="status">{timer.ended ? "Rehearsal time complete." : timer.running ? "Rehearsal running." : "Ready when you are."}</p>
        <Field label="Rehearsal duration"><select value={duration} disabled={timer.running} onChange={(e) => { setDuration(+e.target.value); timer.reset(+e.target.value); }}><option value={60}>1 minute</option><option value={120}>2 minutes</option><option value={180}>3 minutes</option></select></Field>
        <div className="actions"><button className="action action--primary" onClick={timer.running ? timer.pause : timer.start}>{timer.running ? "Pause rehearsal" : "Start / resume rehearsal"}</button><button className="action action--outline" onClick={() => timer.reset()}>Reset timer</button></div>
      </section>
    </div>
  </div>;
}
