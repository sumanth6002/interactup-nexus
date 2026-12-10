"use client";

import { districtIndex } from "../lib/district-stops";
import { useEffect, useState } from "react";
import { Action, Field, Note } from "./primitives";
import { saveAs } from "../lib/exports";
import { activity } from "../lib/local";
import { randomDifferent, topics, type TopicCategory } from "../lib/prompts";
import { nextParticipant, participantNames } from "../lib/table";
import { clockText, useTimer } from "../lib/timer";
import { useDistrictCue } from "./district-site";

type Turn = { name: string; prompt: string; feedback: string; seconds: number; kind: "Completed" | "Skipped" };
export function Table() {
  const [aliases, setAliases] = useState("");
  const [category, setCategory] = useState<TopicCategory>("Community");
  const [seconds, setSeconds] = useState(60);
  const [names, setNames] = useState<string[]>([]);
  const [active, setActive] = useState(0);
  const [prompt, setPrompt] = useState("");
  const [feedback, setFeedback] = useState("");
  const [notes, setNotes] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [stage, setStage] = useState<"setup" | "live" | "finished">("setup");
  const setCue = useDistrictCue();
  useEffect(() => setCue(districtIndex.campus, stage === "finished" ? 3 : active % 3), [stage, active, setCue]);
  const timer = useTimer(seconds);
  const candidates = participantNames(aliases);
  const currentTurn = (kind: Turn["kind"]): Turn => ({ name: names[active], seconds: seconds - timer.left, prompt, feedback, kind });

  function report(entries: Turn[]) {
    return ["INTERACTUP / TABLE MODE", `Participants: ${names.join(", ")}`, `Prompt category: ${category}`,
      ...entries.map((turn) => `${turn.name} · ${turn.kind} · ${turn.seconds}s\n${turn.prompt}${turn.feedback ? "\nPeer feedback: " + turn.feedback : ""}`),
      `Facilitator notes:\n${notes || "No notes entered."}`].join("\n\n");
  }

  function move(kind: Turn["kind"]) {
    setTurns([...turns, currentTurn(kind)]);
    setActive(nextParticipant(active, names.length));
    setPrompt(randomDifferent(topics[category], prompt));
    setFeedback("");
    timer.reset();
  }
  function finish() {
    timer.pause();
    const hadTurn = feedback.trim() || timer.left < seconds;
    const final = hadTurn ? [...turns, currentTurn("Completed")] : turns;
    setTurns(final);
    activity("Table", "Table discussion", `${names.length} participants · ${final.length} turns logged.`, report(final));
    setStage("finished");
  }

  if (stage === "setup") return <section className="wrap content panels"><form className="panel stack" onSubmit={(e) => {
    e.preventDefault();
    if (candidates.length < 2) return;
    setNames(candidates); setActive(0); setTurns([]); setFeedback(""); setNotes(""); setPrompt(randomDifferent(topics[category], "")); timer.reset(); setStage("live");
  }}>
    <h2>Set the table.</h2><Field label="Participant names or aliases"><textarea maxLength={460} placeholder="Asha, Priya, Samir" value={aliases} onChange={(e) => setAliases(e.target.value)} required /></Field>
    <Note>Add 2–16 unique aliases separated by commas or line breaks.</Note>
    <Field label="Prompt category"><select value={category} onChange={(e) => setCategory(e.target.value as TopicCategory)}>{Object.keys(topics).map((key) => <option key={key}>{key}</option>)}</select></Field>
    <Field label="Speaking time per turn"><select value={seconds} onChange={(e) => {setSeconds(+e.target.value);timer.reset(+e.target.value);}}><option value={30}>30 seconds</option><option value={60}>1 minute</option><option value={90}>90 seconds</option><option value={120}>2 minutes</option></select></Field>
    <button className="action action--primary" disabled={candidates.length < 2}>Create session</button>
  </form><div className="panel tone-butter stack"><h2>One phone.<br />One turn at a time.</h2><p>Set a timer, pass the device to the next speaker, then make room for peer feedback. The facilitator can download the group’s notes at the end.</p></div></section>;

  if (stage === "finished") return <div className="wrap content panels"><section className="panel stack tone-butter"><h2>Session summary</h2><p>{names.join(", ")}</p><p>{turns.length} {turns.length === 1 ? "turn" : "turns"} logged. A copy is in your Growth Passport.</p><div className="actions"><button className="action action--primary" onClick={() => saveAs("interactup-table-session.txt", report(turns))}>Download session notes</button><Action href="/passport/" kind="outline">Growth Passport</Action><button className="text-link" onClick={() => setStage("setup")}>New session</button></div></section>
    <section className="stack"><h3>Turn log</h3><ol className="history-list">{turns.map((turn, i) => <li key={i}><strong>{turn.name} · {turn.kind} · {turn.seconds}s</strong><p>{turn.prompt}</p>{turn.feedback && <p>{turn.feedback}</p>}</li>)}</ol>{notes && <><h3>Facilitator notes</h3><p>{notes}</p></>}</section></div>;

  return <div className="wrap content tool-layout">
    <section className="turn-stage tone-cherry">
      <p className="mono" role="status">{timer.ended ? "Time’s up" : timer.running ? "Turn in progress" : "Pass the phone to"}</p><h2 className="turn-name" key={active} style={{ color: "inherit" }}>{names[active]}</h2><blockquote>{prompt}</blockquote><div className="timelabel">{clockText(timer.left)}</div>
      <div className="actions"><button className="action action--butter" disabled={timer.ended} onClick={timer.running ? timer.pause : timer.start}>{timer.running ? "Pause turn" : "Start / resume turn"}</button><button className="action action--outline" onClick={() => move("Skipped")}>Skip turn</button><button className="action action--outline" data-world-control={districtIndex.campus} onClick={() => move("Completed")}>Next participant</button></div>
    </section>
    <section className="panel stack"><h2>Facilitator notes</h2>
      <Field label="Peer feedback for this turn (optional)"><textarea maxLength={600} value={feedback} onChange={(e) => setFeedback(e.target.value)} /></Field>
      <Field label="Session notes (optional)"><textarea maxLength={2200} value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
      <button className="action action--outline" disabled={timer.running || timer.left !== seconds} onClick={() => setPrompt(randomDifferent(topics[category], prompt))}>New prompt</button>
      <button className="action action--primary" onClick={finish}>Finish session</button>
      <Note>{turns.length} turns logged · Up next: {names[nextParticipant(active, names.length)]}</Note>
    </section>
  </div>;
}
