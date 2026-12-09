"use client";

import { useState } from "react";
import { Action, Field, Note } from "./primitives";
import { saveAs } from "../lib/exports";
import { activity, stringsShape, useLocal } from "../lib/local";
import { official } from "../data/official";
import { downloadProposal } from "../lib/pdf";

const initial = { college: "", department: "", coordinator: "", interests: "", size: "", activities: "", timing: "" };
const guard = stringsShape(initial);
const fields = [
  ["college", "College name"], ["department", "Department"], ["coordinator", "Proposed coordinator"],
  ["interests", "Student interests"], ["size", "Proposed team size"], ["activities", "Intended activities"], ["timing", "Suggested launch timeline"],
] as const;

export function Chapter() {
  const [draft, setDraft] = useLocal("chapter", initial, guard);
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const valid = draft.college.trim() && Number.isInteger(+draft.size) && +draft.size > 0 && +draft.size <= 1000;
  const sections = [
    { title: "Faculty outreach letter", text: `Dear Faculty Adviser,\n\nWe would like to discuss proposing an InteractUp chapter at ${draft.college}. Our first team would have about ${draft.size} students${draft.department ? " from " + draft.department : ""}. We would welcome your advice on campus approvals, activity space and faculty support.\n\nCould we arrange a short planning meeting?\n\n${draft.coordinator || "Proposed student team"}` },
    { title: "Chapter overview", text: `College: ${draft.college}\nDepartment: ${draft.department || "To confirm"}\nProposed coordinator: ${draft.coordinator || "To confirm"}\nProposed team: ${draft.size} students\nStudent interests: ${draft.interests || "Identify with a student listening session"}` },
    { title: "First activity plan", text: `Timing: ${draft.timing || "Agree after faculty and InteractUp review"}.\nStart with a short listening session, then run ${draft.activities || "a facilitated speaking and peer-learning meetup"}. Assign a facilitator, an accessibility contact and a note-taker. Review feedback before expanding.` },
    { title: "Launch checklist", text: ["Confirm a faculty sponsor and campus approval process.", "Contact InteractUp to confirm chapter requirements.", "Agree on venue, roles and accessibility needs.", "Share an activity plan for review before promoting any official chapter.", `Official contact: WhatsApp ${official.phone}.`].join("\n") },
  ];
  const text = ["INTERACTUP CHAPTER PROPOSAL / DRAFT FOR REVIEW", ...sections.map(({ title, text }) => `${title}\n${text}`)].join("\n\n");
  function record() { activity("Chapter", draft.college, `Chapter proposal draft · ${draft.size} students`, text, "chapter-draft"); }
  return <div className="wrap content tool-layout">
    <form className="panel stack no-print" onSubmit={(e) => { e.preventDefault(); if (valid) {setPreview(true);setMessage("Draft prepared for review.");} }}>
      <h2>Build the proposal.</h2>
      {fields.map(([key, label]) => <Field key={key} label={label}>{key === "activities" || key === "interests" ?
        <textarea maxLength={500} value={draft[key]} onChange={(e) => setDraft((previous) => ({ ...previous, [key]: e.target.value }))} /> :
        <input type={key === "size" ? "number" : "text"} min={key === "size" ? 1 : undefined} max={key === "size" ? 1000 : undefined} required={key === "size" || key === "college"} maxLength={120}
          value={draft[key]} onChange={(e) => setDraft((previous) => ({ ...previous, [key]: e.target.value }))} />}</Field>)}
      <button className="action action--primary" disabled={!valid}>Generate draft</button><p role="status">{message}</p>
    </form>
    <section className="panel tone-glacier stack proposal">
      <div className="mono">CHAPTER PROPOSAL / DRAFT FOR REVIEW</div>
      <h2>{preview && valid ? draft.college : "The first conversation."}</h2>
      <Note>Review the draft with your faculty and InteractUp. An official chapter requires their approval.</Note>
      {preview && valid && <>{sections.map(({ title, text }) => <div key={title}><h3>{title}</h3><p style={{ whiteSpace: "pre-line" }}>{text}</p></div>)}
      <div className="actions no-print"><button className="action action--primary" disabled={busy} onClick={async () => {
        setBusy(true);
        try { await downloadProposal("Campus chapter proposal", "Illustrative draft for faculty and InteractUp review", sections, "interactup-chapter-proposal.pdf"); record(); setMessage("Chapter proposal PDF downloaded."); }
        catch { setMessage("PDF export is unavailable. Download the text draft."); }
        finally { setBusy(false); }
      }}>Download chapter PDF</button><button className="action action--outline" onClick={() => { saveAs("interactup-chapter-proposal.txt", text); record(); setMessage("Chapter text downloaded."); }}>Download text</button></div></>}
      <div className="no-print"><Action href={official.contact + "?text=" + encodeURIComponent("Hello, I would like to discuss proposing an InteractUp college chapter.")} external kind="outline">Ask InteractUp about approval</Action></div>
    </section>
  </div>;
}
