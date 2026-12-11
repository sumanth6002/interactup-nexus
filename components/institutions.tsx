"use client";

import { useState, useSyncExternalStore } from "react";
import { Action, Field, Note, Stat } from "./primitives";
import { activity, stringsShape, useLocal } from "../lib/local";
import { estimate, immersionTerms, money, official } from "../data/official";
import { buildItinerary, modules } from "../lib/institution";
import { downloadProposal } from "../lib/pdf";

const initial = { institution: "", department: "", cohort: "20", days: "2", objectives: "", timing: "", interests: "", modules: "Market Challenge,Leadership workshop,Delhi heritage circuit" };
const validate = stringsShape(initial);

function subscribeToLocation(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
}
const locationSearch = () => window.location.search;
const emptySearch = () => "";

export function Institutions() {
  const search = useSyncExternalStore(subscribeToLocation, locationSearch, emptySearch);
  const query = new URLSearchParams(search);
  const presetCohort = query.get("cohort"), presetDays = query.get("days");
  const preset = presetCohort && presetDays && /^\d+$/.test(presetCohort) && /^\d+$/.test(presetDays) &&
    estimate(+presetCohort, +presetDays) ? { cohort: String(+presetCohort), days: String(+presetDays) } : null;
  const [saved, setSaved] = useLocal("institution", initial, validate);
  const [edited, setEdited] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const draft = edited || !preset ? saved : { ...saved, ...preset };
  const selected = draft.modules.split(",").filter(Boolean);
  const quote = estimate(+draft.cohort, +draft.days);
  const itinerary = buildItinerary(quote ? +draft.days : 0, selected, draft.objectives);
  function update(key: keyof typeof initial, value: string) { setEdited(true); setSaved({ ...draft, [key]: value }); }

  async function generate() {
    if (!quote || !draft.institution.trim() || busy) return;
    setBusy(true);
    const sections = [
      { title: "Institution", text: [draft.institution, `Department: ${draft.department || "To confirm"}`, `Cohort: ${draft.cohort} students / ${draft.days} days`, `Preferred timing: ${draft.timing || "To confirm"}`, `Programme interests: ${draft.interests || "To discuss"}`].join("\n") },
      { title: "Learning objectives", text: draft.objectives || "Apply leadership, communication and market decision-making in teams." },
      ...itinerary.map((row) => ({ title: `Day ${row.day} / ${row.title}`, text: [row.location, `09:00 / ${row.morning}`, row.midday, row.evening, row.goal].join("\n") })),
      { title: "Indicative investment", text: [`Base: INR ${new Intl.NumberFormat("en-IN").format(quote.total)} at INR 3,000 per student per day.`, "Accommodation tier, additional workshop requirements, industry visits and custom scheduling require consultation.", `Contact InteractUp on WhatsApp at ${official.phone}. Published rate: ${official.immersion}`, "Illustrative timings. Programme availability, inclusions and the official quote must be confirmed with InteractUp."].join("\n") },
    ];
    try {
      await downloadProposal("Delhi immersion proposal", "Illustrative faculty planning draft", sections, "interactup-immersion-proposal.pdf");
      activity("Institution", draft.institution, `${draft.cohort} students · ${draft.days} days · from ${money(quote.total)}`, sections.map(({ title, text }) => title + "\n" + text).join("\n\n"), "institution-draft");
      setMessage("Proposal PDF downloaded.");
    } catch { setMessage("PDF generation is unavailable. You can print the preview instead."); }
    finally { setBusy(false); }
  }

  return <div className="wrap content tool-layout">
    <div className="panel stack no-print"><h2>Configure your cohort</h2>
      <Field label="Institution name"><input maxLength={120} required value={draft.institution} onChange={(e) => update("institution", e.target.value)} /></Field>
      <Field label="Department"><input maxLength={120} value={draft.department} onChange={(e) => update("department", e.target.value)} /></Field>
      <div className="two"><Field label="Cohort size"><input type="number" min={immersionTerms.minimum} step={1} required value={draft.cohort} onChange={(e) => update("cohort", e.target.value)} aria-invalid={!quote} /></Field>
      <Field label="Duration (days)"><select value={draft.days} onChange={(e) => update("days", e.target.value)}>{[2, 3, 4, 5, 6, 7].map((day) => <option key={day}>{day}</option>)}</select></Field></div>
      {!quote && <p role="status" className="result-message">Use a whole-number cohort of at least 20 students.</p>}
      <Field label="Preferred scheduling"><input maxLength={120} placeholder="Month, weekday preferences or exam dates" value={draft.timing} onChange={(e) => update("timing", e.target.value)} /></Field>
      <Field label="Programme interests"><input maxLength={160} value={draft.interests} onChange={(e) => update("interests", e.target.value)} /></Field>
      <Field label="Learning objectives"><textarea maxLength={320} value={draft.objectives} onChange={(e) => update("objectives", e.target.value)} /></Field>
      <fieldset><legend>Preferred activities</legend>{modules.map(([title]) => <label className="choice" key={title}><input type="checkbox" checked={selected.includes(title)} onChange={(e) => update("modules", (e.target.checked ? [...selected, title] : selected.filter((item) => item !== title)).join(","))} />{title}</label>)}</fieldset>
      <div className="actions"><button className="action action--primary" onClick={generate} disabled={busy || !quote || !draft.institution.trim()}>{busy ? "Creating PDF…" : "Download proposal PDF"}</button><button className="action action--outline" onClick={() => window.print()}>Print preview</button><button className="text-link" onClick={() => { setSaved(draft); setEdited(true); setMessage("Draft saved in this browser."); }}>Save draft</button></div><p role="status" className="note">{message || "Enter an institution name to enable PDF export."}</p>
    </div>
    <section className="panel tone-glacier stack proposal"><div className="mono">NEW DELHI / FIELD PLAN</div><h2>{draft.institution.trim() || "Your Delhi itinerary"}</h2>
      {draft.department && <p>{draft.department}</p>}
      {draft.timing && <p>Preferred schedule · {draft.timing}</p>}
      {draft.interests && <p>Programme interests · {draft.interests}</p>}
      <Note>Illustrative itinerary. InteractUp confirms timing, venues, programme inclusions and availability.</Note>
      {quote && <><div className="two" aria-live="polite"><Stat label="Starting cohort estimate" value={money(quote.total)} /><Stat label="Starting per student" value={money(quote.perStudent)} /></div>
        <p className="note">{draft.cohort} students × {draft.days} days × ₹3,000 published starting rate. Custom workshops, accommodation and industry visits can change the final quote.</p>
        <ol className="route-index itinerary-flow">{itinerary.map((row) => <li key={row.day + row.midday}>
          <div><div className="mono">DAY {row.day}</div><h3>{row.title}</h3><p>{row.location}</p>
          <p>09:00 · {row.morning}<br />{row.midday}<br />{row.evening}</p><p><strong>Learning focus</strong> · {row.goal}</p></div>
        </li>)}</ol>
      </>}
      <p>Official contact · {official.phone}</p>
      <div className="actions no-print"><Action href={official.contact + "?text=" + encodeURIComponent("Hello, I’d like to discuss an InteractUp university immersion proposal.")} external>Discuss with InteractUp</Action><Action href="/immersion/#programme-terms" kind="outline">Published terms</Action></div>
    </section>
  </div>;
}
