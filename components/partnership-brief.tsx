"use client";

import { useState } from "react";
import { ArrowUpRight, Copy } from "lucide-react";
import { official } from "../data/official";

export const collaborationAreas = [
  { title: "Fieldwork and research", detail: "Explore customer experience audits, stock and asset checks, field surveys or youth research." },
  { title: "Campus engagement", detail: "Discuss a campus outreach, awareness or product activation brief." },
  { title: "Competitions and branded challenges", detail: "Scope a case, pitch or other student challenge around a brief and agreed judging criteria." },
] as const;

export function PartnershipBrief() {
  const [area, setArea] = useState(0);
  const [brief, setBrief] = useState("");
  const [status, setStatus] = useState("");
  const selected = collaborationAreas[area];
  const message = "Hello InteractUp, I’d like to discuss a partnership on " + selected.title.toLowerCase() +
    "." + (brief.trim() ? "\n\n" + brief.trim() : "");
  const destination = official.contact + "?text=" + encodeURIComponent(message);
  return <div className="partnership-brief">
    <fieldset className="brief-areas">
      <legend>Choose a collaboration area</legend>
      {collaborationAreas.map(({ title, detail }, index) => <label key={title} className="brief-option">
        <input type="radio" name="partnership-area" value={index} checked={area === index} onChange={() => {
          setArea(index);
          setStatus("");
        }} />
        <span><strong>{title}</strong><small>{detail}</small></span>
      </label>)}
    </fieldset>
    <div className="brief-message">
      <label htmlFor="brand-brief">Your project brief</label>
      <p id="brief-help">Include your objective, intended audience, locations and timeframe.</p>
      <textarea id="brand-brief" aria-describedby="brief-help" rows={5} maxLength={1400} value={brief} onChange={(event) => {
        setBrief(event.target.value);
        setStatus("");
      }} placeholder="We’re looking to …" />
      <div className="actions">
        <a className="action action--primary" href={destination} target="_blank" rel="noreferrer">
          Continue to WhatsApp <ArrowUpRight size={16} aria-hidden />
        </a>
        <button type="button" className="action action--outline" onClick={async () => {
          try {
            await navigator.clipboard.writeText(message);
            setStatus("Brief copied.");
          } catch {
            setStatus("Select the text in your project brief to copy it.");
          }
        }}><Copy size={16} aria-hidden /> Copy brief</button>
      </div>
      <p className="enquiry-note">Opens a draft for InteractUp at {official.phone}. Review it in WhatsApp before sending.</p>
      {status && <p role="status">{status}</p>}
    </div>
  </div>;
}
