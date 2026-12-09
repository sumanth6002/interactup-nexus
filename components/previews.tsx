"use client";

import { useState } from "react";
import { ArrowUpRight, Radio } from "lucide-react";
import { Action, Field, Ribbon } from "./primitives";
import { estimate, immersionTerms, money } from "../data/official";
import { labs, programmes } from "../data/programmes";

const dots = Array.from({ length: 45 }, (_, index) => {
  const angle = index * Math.PI * (3 - Math.sqrt(5));
  const radius = Math.sqrt(index / 44) * 100;
  return {
    x: (160 + Math.cos(angle) * radius * 1.25).toFixed(4),
    y: (145 + Math.sin(angle) * radius * .86).toFixed(4),
    r: 2.8 + ((index * 13) % 6) / 2,
  };
});

export function ImpactGraphic() {
  const [spread, setSpread] = useState(false);
  return <div className="impact-graphic">
    <svg viewBox="0 0 320 280" role="img" aria-label="A constellation of 45 dots representing the lower bound of published campus reach">
      <g className="orbit">
        <ellipse cx="160" cy="145" rx="144" ry="104" transform="rotate(-19 160 145)" />
        <ellipse cx="160" cy="145" rx="144" ry="104" transform="rotate(19 160 145)" />
      </g>
      {dots.map(({ x, y, r }, i) => <circle className="impact-dot" key={i} cx={spread ? 45 + (i % 9) * 28 : x} cy={spread ? 83 + Math.floor(i / 9) * 31 : y} r={r} />)}
    </svg>
    <button className="text-link" onClick={() => setSpread(!spread)} aria-pressed={spread}>{spread ? "Show constellation" : "Arrange campus dots"}</button>
  </div>;
}

const prompts = ["What should every student learn outside the classroom?", "Which small decision changed your week?", "Describe a future worth building."];
const beats = ["Problem", "Audience", "Solution", "Business model", "Ask"];
export function LabPreview() {
  const [active, setActive] = useState(0);
  const [prompt, setPrompt] = useState(0);
  const [price, setPrice] = useState(28);
  const [beat, setBeat] = useState(0);
  const lab = labs[active];
  const sold = Math.min(8, Math.max(0, 15 - Math.floor(price / 4)));
  return <>
    <div className="lab-tabs" aria-label="Experience previews">{labs.map(({ id, descriptor }, i) => <button key={id} onClick={() => setActive(i)} aria-pressed={i === active}>{descriptor}</button>)}</div>
    <div className={"lab-demo tone-" + lab.color} data-experience={lab.id} key={lab.id}><div className="lab-preview-description"><Radio aria-hidden size={30} /><h3>{lab.name}</h3><p>{lab.text}</p><Action href={"/experiences/" + lab.id + "/"}>Open workspace</Action></div>
      {lab.id !== "admack" && <div className="lab-sample">
        {active === 0 && <><small>IMPROVISED SPEAKING PROMPT</small><blockquote key={prompt}>{prompts[prompt]}</blockquote><Ribbon /><button className="action action--outline" onClick={() => setPrompt((prompt + 1) % prompts.length)}>New prompt</button></>}
        {active === 1 && <><small>DEMO · EIGHT NOTEBOOKS AT 14 CREDITS EACH</small><Field label={`Selling price: ${price} credits`}><input type="range" min={16} max={60} value={price} onChange={(e) => setPrice(+e.target.value)} /></Field><p aria-live="polite">{sold} sold · {sold * price} revenue · {sold * price - 112} after stock cost</p></>}
        {active === 2 && <><small>PITCH OUTLINE · {beat + 1} / {beats.length}</small><blockquote key={beat}>{beats[beat]}</blockquote><button className="action action--outline" onClick={() => setBeat((beat + 1) % beats.length)}>Next beat</button></>}
      </div>}
    </div>
  </>;
}

export function BudgetPreview() {
  const [cohort, setCohort] = useState("20");
  const [days, setDays] = useState(2);
  const value = estimate(Number(cohort), days);
  return <div className="budget-preview">
    <div className="mono">COHORT BUDGET PREVIEW</div><h3>Plan a field trip.</h3>
    <div className="two"><Field label="Students"><input type="number" min={immersionTerms.minimum} step="1" value={cohort} onChange={(e) => setCohort(e.target.value)} /></Field>
    <Field label="Days"><select value={days} onChange={(e) => setDays(+e.target.value)}>{[2, 3, 4, 5, 6, 7].map((day) => <option key={day}>{day}</option>)}</select></Field></div>
    <output><span className="value-change" key={value?.total}>{value ? money(value.total) : "Enter at least 20 students"}</span></output><p>Starting estimate at ₹3,000 per student per day.</p>
    <Action href={`/institutions/?cohort=${value ? cohort : 20}&days=${days}`}>Open Institution Studio</Action>
  </div>;
}

const tracks = {
  Communication: ["fluency", "theatre", "inspiretalk"],
  Leadership: ["student-community", "college-chapters", "international"],
  Entrepreneurship: ["blueprint-syndicate", "startup-group", "delhi-immersion"],
  Community: ["connect-circle", "social", "college-chapters"],
};
export function PathPreview() {
  const [track, setTrack] = useState<keyof typeof tracks>("Communication");
  return <div>
    <div className="chips" aria-label="Suggested interests">{(Object.keys(tracks) as (keyof typeof tracks)[]).map((name) => <button className="chip" key={name} aria-pressed={track === name} onClick={() => setTrack(name)}>{name}</button>)}</div>
    <ol className="path-steps">{tracks[track].map((slug) => { const p = programmes.find((item) => item.slug === slug)!; return <li key={slug}><a href={"/programmes/" + slug + "/"}>{p.name}<ArrowUpRight size={16} aria-hidden /></a><p>{p.description}</p></li>; })}</ol>
    <p className="source-note">An editorial route based on related skills. <a href="/pathways/">Find and compare opportunities <ArrowUpRight size={14} aria-hidden /></a></p>
  </div>;
}
