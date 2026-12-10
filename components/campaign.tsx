"use client";

import { districtIndex } from "../lib/district-stops";
import { useEffect, useRef, useState } from "react";
import { Field, Note } from "./primitives";
import { canvasImage, wrapText } from "../lib/exports";
import { activity, stringsShape, useLocal } from "../lib/local";
import { randomDifferent } from "../lib/prompts";
import { useDistrictCue } from "./district-site";

const briefs = ["Pocket-sized cloud for hot commutes", "A library that lends five minutes of quiet", "A tote that refuses to carry bad ideas", "A tea blend for unfinished conversations"];
const palettes: Record<string, [string, string, string]> = {
  "Glacier / Cherry": ["#c6e8fa", "#790c35", "#ffdd85"],
  "Cherry / Butter": ["#790c35", "#ffdd85", "#c6e8fa"],
  "Butter / Ink": ["#ffdd85", "#191e29", "#c6e8fa"],
  "Ink / Snow": ["#191e29", "#f6f8fc", "#ffdd85"],
};
const initial = { brief: briefs[0], audience: "Students", objective: "Introduce a new product", positioning: "", headline: "Carry a little weather.", slogan: "Take shade with you.", palette: "Glacier / Cherry", type: "Editorial serif", layout: "Orbit", rationale: "" };
const guard = stringsShape(initial);
const fonts: Record<string, string> = { "Editorial serif": "Georgia", "Heavy sans": "Arial", "Mono": "monospace" };
const layouts = ["Orbit", "Signal", "Stack"];

function renderPoster(canvas: HTMLCanvasElement, draft: typeof initial) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const [paper, ink, stamp] = palettes[draft.palette] ?? palettes[initial.palette];
  const { width, height } = canvas;
  ctx.fillStyle = paper; ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = 3; ctx.strokeRect(36, 36, width - 72, height - 72);
  ctx.font = "22px monospace"; ctx.fillText("ADMACK / CREATIVE STUDIO", 67, 89);
  ctx.save();
  ctx.translate(490, 325);
  ctx.fillStyle = stamp;
  if (draft.layout === "Signal") {
    ctx.fillRect(-140, -126, 290, 252);
    ctx.strokeStyle = ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-197, 28); ctx.lineTo(-104, 28); ctx.lineTo(-53, -77); ctx.lineTo(15, 89); ctx.lineTo(68, -55); ctx.lineTo(103, 28); ctx.lineTo(170, 28); ctx.stroke();
  } else if (draft.layout === "Stack") {
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.rotate(-.38); ctx.fillStyle = i % 2 ? stamp : ink; ctx.fillRect(-180 + i * 19, -110 + i * 22, 310, 12); ctx.restore();
    }
  } else {
    ctx.beginPath(); ctx.arc(0, 0, 124, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = ink;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.ellipse(0, 0, 201, 38 + i * 11, (-.6 + i * .23), 0, Math.PI * 2); ctx.stroke();
    }
  }
  ctx.restore();
  ctx.fillStyle = ink;
  const fontSize = draft.headline.length > 60 ? 62 : draft.headline.length > 34 ? 77 : 106;
  ctx.font = `bold ${fontSize}px ${fonts[draft.type] ?? "Georgia"}`;
  const lines = wrapText(ctx, draft.headline, width - 138);
  lines.slice(0, fontSize > 80 ? 3 : 4).forEach((line, i) => ctx.fillText(line, 67, 592 + i * fontSize * .94));
  ctx.font = "31px Arial";
  wrapText(ctx, draft.slogan, width - 138).slice(0, 2).forEach((line, i) => ctx.fillText(line, 69, 953 + i * 36));
  ctx.beginPath(); ctx.moveTo(70, 1040); ctx.lineTo(width - 70, 1040); ctx.stroke();
  ctx.font = "19px monospace"; ctx.fillText("INDEPENDENT CAMPAIGN PREVIEW", 69, 1075);
}

export function Campaign() {
  const [draft, setDraft] = useLocal("campaign", initial, guard);
  const setCue = useDistrictCue();
  const composition = Math.max(0, layouts.indexOf(draft.layout));
  useEffect(() => setCue(districtIndex.workshop, composition), [composition, setCue]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => { if (canvas.current) renderPoster(canvas.current, draft); }, [draft]);
  function update(key: keyof typeof initial, value: string) { setDraft((current) => ({ ...current, [key]: value })); }
  function record() {
    activity("Campaign", draft.headline || draft.brief, `${draft.audience} · ${draft.objective}`,
      [draft.brief, draft.headline, draft.slogan, `Audience: ${draft.audience}`, `Objective: ${draft.objective}`, `Positioning: ${draft.positioning}`, `Rationale: ${draft.rationale}`, `Design: ${draft.palette}, ${draft.type}, ${draft.layout}`].join("\n"), "campaign-draft");
  }

  return <div className="wrap content tool-layout">
    <section className="panel stack">
      <h2>Brief and artwork</h2><Note>Changes are saved in this browser.</Note><a className="text-link workspace-jump" href="#poster-proof">Jump to live poster proof</a>
      <Field label="Fictional product brief"><input maxLength={100} value={draft.brief} onChange={(e) => update("brief", e.target.value)} /></Field>
      <button className="action action--outline" onClick={() => update("brief", randomDifferent(briefs, draft.brief))}>Get another brief</button>
      <div className="two"><Field label="Target audience"><select value={draft.audience} onChange={(e) => update("audience", e.target.value)}>{["Students", "Young professionals", "Creators", "Families", "Small businesses"].map((name) => <option key={name}>{name}</option>)}</select></Field>
      <Field label="Objective"><select value={draft.objective} onChange={(e) => update("objective", e.target.value)}>{["Introduce a new product", "Drive a first trial", "Explain a benefit", "Change a habit"].map((name) => <option key={name}>{name}</option>)}</select></Field></div>
      <Field label="Positioning"><input maxLength={200} value={draft.positioning} onChange={(e) => update("positioning", e.target.value)} /></Field>
      <Field label="Poster headline"><input maxLength={100} value={draft.headline} onChange={(e) => update("headline", e.target.value)} /></Field>
      <Field label="Slogan"><input maxLength={100} value={draft.slogan} onChange={(e) => update("slogan", e.target.value)} /></Field>
      <div className="two"><Field label="Palette"><select value={draft.palette} onChange={(e) => update("palette", e.target.value)}>{Object.keys(palettes).map((name) => <option key={name}>{name}</option>)}</select></Field>
      <Field label="Typography"><select value={draft.type} onChange={(e) => update("type", e.target.value)}>{Object.keys(fonts).map((name) => <option key={name}>{name}</option>)}</select></Field></div>
      <Field label="Composition"><select value={draft.layout} onChange={(e) => update("layout", e.target.value)}>{layouts.map((name) => <option key={name}>{name}</option>)}</select></Field>
      <button className="action action--outline" type="button" data-world-control={districtIndex.workshop} onClick={() => update("layout", layouts[(composition + 1) % layouts.length])}>Try next composition</button>
      <Field label="Campaign rationale"><textarea maxLength={1000} value={draft.rationale} onChange={(e) => update("rationale", e.target.value)} /></Field>
      <div className="actions"><button className="action action--primary" onClick={() => { record(); setMessage("Campaign added to your Passport."); }}>Add to Passport</button><button className="action action--outline" onClick={() => { setDraft(initial); setMessage("Campaign reset to the starting brief."); }}>Reset draft</button></div>
      <p role="status">{message}</p>
    </section>
    <figure id="poster-proof" className="panel tone-glacier stack campaign-proof">
      <h2>Poster proof</h2>
      <canvas className="poster-canvas" ref={canvas} width="890" height="1120" aria-label={`Campaign poster: ${draft.headline} ${draft.slogan}`} />
      <figcaption>{draft.palette} · {draft.type} · {draft.layout} · 890 × 1120 px</figcaption>
      <button className="action action--primary" disabled={busy} onClick={async () => {
        if (!canvas.current) return;
        setBusy(true);
        try {
          if (await canvasImage(canvas.current, "interactup-admack-poster.png")) { record(); setMessage("Poster downloaded and campaign added to your Passport."); }
          else setMessage("The poster could not be exported.");
        } catch { setMessage("The poster could not be exported."); }
        finally { setBusy(false); }
      }}>Download poster PNG</button>
    </figure>
  </div>;
}
