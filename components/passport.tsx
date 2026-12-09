"use client";

import { useRef, useState } from "react";
import { Action, Note, Stat } from "./primitives";
import { SaveProgramme } from "./directory";
import { clearLocal, emptyHistory, emptySaved, exportLocal, historyKey, isActivities, isStrings, savedKey, useLocal } from "../lib/local";
import { saveAs } from "../lib/exports";
import { programmes } from "../data/programmes";
import { official } from "../data/official";

const nextSteps = {
  Speaking: ["/community/table/", "Practise with a group"],
  Market: ["/immersion/", "Explore the Delhi immersion"],
  Pitch: ["/programmes/startup-group/", "Explore the Start-Up Group"],
  Campaign: ["/experiences/pitch/", "Pitch the campaign idea"],
  Institution: ["/immersion/", "Explore the Delhi itinerary"],
  Table: ["/community/chapter/", "Plan a campus chapter"],
  Chapter: ["/community/", "Explore community opportunities"],
};

export function Passport() {
  const [history] = useLocal(historyKey, emptyHistory, isActivities);
  const [saved] = useLocal(savedKey, emptySaved, isStrings);
  const [status, setStatus] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const opportunities = programmes.filter((p) => saved.includes(p.slug));
  const recommendation = history.length ? nextSteps[history[0].kind] : ["/experiences/", "Try an Experience Lab tool"];
  return <div className="wrap content tool-layout">
    <aside className="panel tone-butter stack">
      <div className="mono">PERSONAL PRACTICE RECORD</div>
      <h2>Growth Passport</h2>
      <div className="two"><Stat label="Activity records" value={history.length} /><Stat label="Saved programmes" value={opportunities.length} /></div>
      <Note>Practice and draft records belong to this browser. For official registrations or programme records, use InteractUp’s own channels.</Note>
      <details><summary>Official competition progression</summary><Note>InteractUp’s published competition ladder pauses progression after a loss and retains the current level. See the <a href={official.home}>official site’s certificate streak system</a>.</Note></details>
      <Action href={recommendation[0]}>{recommendation[1]}</Action>
      <div className="actions"><button className="action action--outline" onClick={() => {
        saveAs("interactup-local-data.json", JSON.stringify(exportLocal(), null, 2), "application/json");
        setStatus("Local data exported.");
      }}>Export my data</button><button className="text-link" onClick={() => dialog.current?.showModal()}>Delete local data</button></div>
      <p role="status">{status}</p>
    </aside>
    <div className="stack">
      <section className="panel stack"><h2>Activity timeline</h2>
        {history.length ? <ol className="history-list">{history.map((item) => <li key={item.id}>
          <div className="mono">{item.kind} · <time dateTime={item.date}>{new Date(item.date).toLocaleDateString("en-IN")}</time></div><strong>{item.title}</strong><p>{item.summary}</p>
          {item.artifact && <button className="text-link" onClick={() => saveAs(`interactup-${item.kind.toLowerCase()}-${item.id.slice(0, 8)}.txt`, item.artifact!)}>Download record</button>}
        </li>)}</ol> : <p>Finish a practice session or add a creative draft to begin your timeline.</p>}
      </section>
      <section className="panel stack tone-glacier"><h2>Saved opportunities</h2>
        {opportunities.length ? <ul className="history-list">{opportunities.map((item) => <li key={item.slug}><a href={"/programmes/" + item.slug + "/"}><strong>{item.name}</strong></a><p>{item.description}</p><div><SaveProgramme slug={item.slug} /></div></li>)}</ul> : <p>Use Save in the programme directory to keep an opportunity here.</p>}
        <Action href="/pathways/" kind="outline">Browse opportunities</Action>
      </section>
    </div>
    <dialog className="dialog" ref={dialog} aria-labelledby="delete-title">
      <div className="stack"><h3 id="delete-title">Delete this browser’s data?</h3><p>This clears your drafts, activity records and saved programmes from this browser.</p>
      <div className="actions"><button className="action action--outline" autoFocus onClick={() => dialog.current?.close()}>Cancel</button><button className="action action--primary" onClick={() => {clearLocal();dialog.current?.close();setStatus("Local data deleted.");}}>Delete data</button></div></div>
    </dialog>
  </div>;
}
