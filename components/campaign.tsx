"use client";

import { districtIndex } from "../lib/district-stops";
import { useEffect, useRef, useState } from "react";
import { Field, Note } from "./primitives";
import { canvasImage, wrapText } from "../lib/exports";
import { activity, stringsShape, useLocal } from "../lib/local";
import { randomDifferent } from "../lib/prompts";
import { useDistrictCue, useLabTelemetry } from "./district-site";

const briefs = [
  "Pocket-sized cloud for hot commutes",
  "A library that lends five minutes of quiet",
  "A tote that refuses to carry bad ideas",
  "A tea blend for unfinished conversations",
];
const palettes: Record<string, [string, string, string, string]> = {
  "Glacier / Cherry": ["#c6e8fa", "#790c35", "#ffdd85", "#191e29"],
  "Cherry / Butter": ["#790c35", "#ffdd85", "#c6e8fa", "#f6f8fc"],
  "Butter / Ink": ["#ffdd85", "#191e29", "#790c35", "#c6e8fa"],
  "Ink / Snow": ["#191e29", "#f6f8fc", "#ffdd85", "#790c35"],
};
const initial = {
  brief: briefs[0],
  audience: "Students",
  objective: "Introduce a new product",
  positioning: "",
  headline: "Carry a little weather.",
  slogan: "Take shade with you.",
  palette: "Glacier / Cherry",
  type: "Editorial serif",
  layout: "Orbit",
  rationale: "",
};
const guard = stringsShape(initial);
const fonts: Record<string, string> = { "Editorial serif": "Georgia, serif", "Heavy sans": "Arial, sans-serif", Mono: "monospace" };
const layouts = ["Orbit", "Signal", "Stack"];

function drawBriefMotif(ctx: CanvasRenderingContext2D, brief: string, ink: string, stamp: string, accent: string) {
  const lower = brief.toLowerCase();
  if (lower.includes("quiet") || lower.includes("library") || lower.includes("book")) {
    // Architectural open book + acoustic quiet portal
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.moveTo(-110, 48);
    ctx.quadraticCurveTo(-55, 16, 0, 36);
    ctx.quadraticCurveTo(55, 16, 110, 48);
    ctx.lineTo(110, -34);
    ctx.quadraticCurveTo(55, -62, 0, -40);
    ctx.quadraticCurveTo(-55, -62, -110, -34);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = stamp;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(0, 36);
    ctx.stroke();
    for (let r = 1; r <= 3; r++) {
      ctx.strokeStyle = r % 2 ? accent : stamp;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -52, 24 + r * 22, Math.PI * 1.18, Math.PI * 1.82);
      ctx.stroke();
    }
  } else if (lower.includes("tote") || lower.includes("bag") || lower.includes("idea")) {
    // Structured graphic tote with geometric emblem
    ctx.strokeStyle = ink;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, -48, 34, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.moveTo(-72, -38);
    ctx.lineTo(72, -38);
    ctx.lineTo(84, 78);
    ctx.lineTo(-84, 78);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = stamp;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(34, 24);
    ctx.lineTo(0, 56);
    ctx.lineTo(-34, 24);
    ctx.closePath();
    ctx.fill();
  } else if (lower.includes("tea") || lower.includes("chai") || lower.includes("blend")) {
    // Terracotta kulhad + rising conversation steam curves
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.moveTo(-64, -18);
    ctx.lineTo(64, -18);
    ctx.lineTo(44, 72);
    ctx.lineTo(-44, 72);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = stamp;
    ctx.fillRect(-52, 10, 104, 18);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 5;
    for (const sx of [-26, 0, 26]) {
      ctx.beginPath();
      ctx.moveTo(sx, -34);
      ctx.bezierCurveTo(sx - 16, -54, sx + 16, -74, sx, -94);
      ctx.stroke();
    }
  } else {
    // Pocket-sized cloud & cooling sunbeams
    ctx.fillStyle = stamp;
    ctx.beginPath();
    ctx.arc(46, -34, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(-44, 14, 34, 0, Math.PI * 2);
    ctx.arc(-4, -8, 44, 0, Math.PI * 2);
    ctx.arc(44, 14, 32, 0, Math.PI * 2);
    ctx.fillRect(-44, 12, 88, 36);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    for (const dx of [-36, 0, 36]) {
      ctx.beginPath();
      ctx.moveTo(dx, 62);
      ctx.lineTo(dx - 8, 86);
      ctx.stroke();
    }
  }
}

function renderPoster(canvas: HTMLCanvasElement, draft: typeof initial) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const [paper, ink, stamp, accent] = palettes[draft.palette] ?? palettes[initial.palette];
  const { width, height } = canvas;
  const fontFamily = fonts[draft.type] ?? "Georgia, serif";

  // Base paper & subtle risograph halftone dot field
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.fillStyle = ink;
  ctx.globalAlpha = 0.065;
  for (let y = 26; y < height - 20; y += 22) {
    for (let x = 26 + ((y / 22) % 2) * 11; x < width - 20; x += 22) {
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Outer registration border
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, width - 64, height - 64);

  // Composition-specific graphic architecture
  if (draft.layout === "Signal") {
    // Kinetic broadcast poster: diagonal color block + waveform bars + rotated seal
    ctx.save();
    ctx.fillStyle = stamp;
    ctx.beginPath();
    ctx.moveTo(width - 32, 32);
    ctx.lineTo(width - 32, 515);
    ctx.lineTo(32, 345);
    ctx.lineTo(32, 32);
    ctx.closePath();
    ctx.fill();

    // Signal frequency grid
    ctx.fillStyle = ink;
    for (let b = 0; b < 14; b++) {
      const h = 42 + Math.abs(Math.sin(b * 0.65)) * 130;
      ctx.fillRect(72 + b * 54, 410 - h / 2, 26, h);
    }
    ctx.translate(640, 225);
    drawBriefMotif(ctx, draft.brief, ink, paper, accent);
    ctx.restore();

    // Left-aligned monumental editorial header
    ctx.fillStyle = ink;
    ctx.fillRect(62, 62, 310, 38);
    ctx.fillStyle = paper;
    ctx.font = "bold 19px monospace";
    ctx.fillText("ADMACK / SIGNAL SERIES", 78, 87);

    // Rotated objective stamp
    ctx.save();
    ctx.translate(715, 455);
    ctx.rotate(-0.14);
    ctx.fillStyle = accent;
    ctx.fillRect(-115, -34, 230, 68);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.strokeRect(-115, -34, 230, 68);
    ctx.fillStyle = paper;
    ctx.font = "bold 19px monospace";
    ctx.textAlign = "center";
    ctx.fillText(draft.audience.toUpperCase(), 0, 7);
    ctx.restore();
  } else if (draft.layout === "Stack") {
    // Brutalist Swiss grid: split blocks + typographic specimen bands
    ctx.fillStyle = ink;
    ctx.fillRect(32, 32, width - 64, 108);
    ctx.fillStyle = paper;
    ctx.font = "bold 22px monospace";
    ctx.fillText("ADMACK / EXHIBITION EDITION", 64, 94);
    ctx.textAlign = "right";
    ctx.fillStyle = stamp;
    ctx.fillText(draft.audience.toUpperCase(), width - 64, 94);
    ctx.textAlign = "left";

    // Diagonal layered color slabs behind product motif
    ctx.save();
    ctx.translate(445, 315);
    for (let s = 0; s < 5; s++) {
      ctx.save();
      ctx.rotate(-0.16);
      ctx.fillStyle = s % 2 === 0 ? stamp : accent;
      ctx.fillRect(-310 + s * 28, -110 + s * 36, 560, 26);
      ctx.restore();
    }
    ctx.fillStyle = paper;
    ctx.beginPath();
    ctx.arc(0, 0, 128, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    ctx.stroke();
    drawBriefMotif(ctx, draft.brief, ink, stamp, accent);
    ctx.restore();
  } else {
    // Orbit: Swiss-editorial solar disc + orbital rings + structured header bar
    ctx.fillStyle = ink;
    ctx.font = "bold 21px monospace";
    ctx.fillText("ADMACK / CREATIVE STUDIO", 64, 82);
    ctx.textAlign = "right";
    ctx.fillText(`${draft.audience.toUpperCase()} · ${draft.objective.toUpperCase()}`, width - 64, 82);
    ctx.textAlign = "left";

    ctx.beginPath();
    ctx.moveTo(64, 104);
    ctx.lineTo(width - 64, 104);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    ctx.translate(445, 305);
    ctx.fillStyle = stamp;
    ctx.beginPath();
    ctx.arc(0, 0, 148, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, 245, 48 + i * 16, -0.55 + i * 0.24, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawBriefMotif(ctx, draft.brief, ink, paper, accent);
    ctx.restore();
  }

  // Headline & supporting editorial hierarchy
  ctx.fillStyle = ink;
  const headlineY = draft.layout === "Signal" ? 595 : 565;
  const fontSize = draft.headline.length > 58 ? 58 : draft.headline.length > 32 ? 74 : 96;
  ctx.font = `bold ${fontSize}px ${fontFamily}`;
  const headlineLines = wrapText(ctx, draft.headline, width - 132);
  headlineLines.slice(0, 3).forEach((line, i) => {
    ctx.fillText(line, 64, headlineY + i * fontSize * 0.96);
  });

  // Supporting brief + positioning band
  const subY = headlineY + Math.min(3, headlineLines.length) * fontSize * 0.96 + 24;
  ctx.fillStyle = stamp;
  ctx.fillRect(64, subY, 8, 92);
  ctx.fillStyle = ink;
  ctx.font = "bold 28px Arial, sans-serif";
  wrapText(ctx, draft.slogan, width - 170).slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 92, subY + 30 + i * 34);
  });

  const posText = draft.positioning.trim() || draft.brief;
  ctx.font = "21px monospace";
  ctx.globalAlpha = 0.85;
  wrapText(ctx, posText, width - 170).slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 92, subY + 108 + i * 26);
  });
  ctx.globalAlpha = 1;

  // Footer colophon rule
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 1022);
  ctx.lineTo(width - 64, 1022);
  ctx.stroke();

  ctx.fillStyle = ink;
  ctx.font = "500 18px monospace";
  ctx.fillText(`CONCEPT: ${draft.layout.toUpperCase()}`, 64, 1060);
  ctx.textAlign = "right";
  ctx.fillText("INTERACTUP EXPERIENCE LAB", width - 64, 1060);
  ctx.textAlign = "left";
}

export function Campaign() {
  const [draft, setDraft] = useLocal("campaign", initial, guard);
  const setCue = useDistrictCue();
  const updateLab = useLabTelemetry();
  const composition = Math.max(0, layouts.indexOf(draft.layout));
  useEffect(() => setCue(districtIndex.workshop, composition), [composition, setCue]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [posterVersion, setPosterVersion] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!canvas.current) return;
    renderPoster(canvas.current, draft);
    setPosterVersion((v) => v + 1);
  }, [draft]);
  useEffect(() => {
    updateLab({
      creative: {
        canvas: canvas.current,
        version: posterVersion,
        layout: draft.layout,
        palette: draft.palette,
        audience: draft.audience,
        objective: draft.objective,
        headline: draft.headline,
        slogan: draft.slogan,
      },
    });
  }, [posterVersion, draft, updateLab]);
  function update(key: keyof typeof initial, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
  }
  function record() {
    activity(
      "Campaign",
      draft.headline || draft.brief,
      `${draft.audience} · ${draft.objective}`,
      [
        draft.brief,
        draft.headline,
        draft.slogan,
        `Audience: ${draft.audience}`,
        `Objective: ${draft.objective}`,
        `Positioning: ${draft.positioning}`,
        `Rationale: ${draft.rationale}`,
        `Design: ${draft.palette}, ${draft.type}, ${draft.layout}`,
      ].join("\n"),
      "campaign-draft",
    );
  }

  return (
    <div className="wrap content tool-layout">
      <section className="panel stack">
        <h2>Brief and artwork</h2>
        <Note>Changes are saved in this browser.</Note>
        <a className="text-link workspace-jump" href="#poster-proof">
          Jump to live poster proof
        </a>
        <Field label="Fictional product brief">
          <input maxLength={100} value={draft.brief} onChange={(e) => update("brief", e.target.value)} />
        </Field>
        <button className="action action--outline" onClick={() => update("brief", randomDifferent(briefs, draft.brief))}>
          Get another brief
        </button>
        <div className="two">
          <Field label="Target audience">
            <select value={draft.audience} onChange={(e) => update("audience", e.target.value)}>
              {["Students", "Young professionals", "Creators", "Families", "Small businesses"].map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </Field>
          <Field label="Objective">
            <select value={draft.objective} onChange={(e) => update("objective", e.target.value)}>
              {["Introduce a new product", "Drive a first trial", "Explain a benefit", "Change a habit"].map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Positioning">
          <input maxLength={200} value={draft.positioning} onChange={(e) => update("positioning", e.target.value)} />
        </Field>
        <Field label="Poster headline">
          <input maxLength={100} value={draft.headline} onChange={(e) => update("headline", e.target.value)} />
        </Field>
        <Field label="Slogan">
          <input maxLength={100} value={draft.slogan} onChange={(e) => update("slogan", e.target.value)} />
        </Field>
        <div className="two">
          <Field label="Palette">
            <select value={draft.palette} onChange={(e) => update("palette", e.target.value)}>
              {Object.keys(palettes).map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </Field>
          <Field label="Typography">
            <select value={draft.type} onChange={(e) => update("type", e.target.value)}>
              {Object.keys(fonts).map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Composition">
          <select value={draft.layout} onChange={(e) => update("layout", e.target.value)}>
            {layouts.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </Field>
        <button
          className="action action--outline"
          type="button"
          data-world-control={districtIndex.workshop}
          onClick={() => update("layout", layouts[(composition + 1) % layouts.length])}
        >
          Try next composition
        </button>
        <Field label="Campaign rationale">
          <textarea maxLength={1000} value={draft.rationale} onChange={(e) => update("rationale", e.target.value)} />
        </Field>
        <div className="actions">
          <button
            className="action action--primary"
            onClick={() => {
              record();
              setMessage("Campaign added to your Passport.");
            }}
          >
            Add to Passport
          </button>
          <button
            className="action action--outline"
            onClick={() => {
              setDraft(initial);
              setMessage("Campaign reset to the starting brief.");
            }}
          >
            Reset draft
          </button>
        </div>
        <p role="status">{message}</p>
      </section>
      <figure id="poster-proof" className="panel tone-glacier stack campaign-proof">
        <h2>Poster proof</h2>
        <canvas
          className="poster-canvas"
          ref={canvas}
          width="890"
          height="1120"
          aria-label={`Campaign poster: ${draft.headline} ${draft.slogan}`}
        />
        <figcaption>
          {draft.palette} · {draft.type} · {draft.layout} · 890 × 1120 px
        </figcaption>
        <button
          className="action action--primary"
          disabled={busy}
          onClick={async () => {
            if (!canvas.current) return;
            setBusy(true);
            try {
              if (await canvasImage(canvas.current, "interactup-admack-poster.png")) {
                record();
                setMessage("Poster downloaded and campaign added to your Passport.");
              } else setMessage("The poster could not be exported.");
            } catch {
              setMessage("The poster could not be exported.");
            } finally {
              setBusy(false);
            }
          }}
        >
          Download poster PNG
        </button>
      </figure>
    </div>
  );
}
