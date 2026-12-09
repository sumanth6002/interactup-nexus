"use client";

import { useState } from "react";
import { Bookmark, Check, MoveUpRight } from "lucide-react";
import { audiences, categories, programmes } from "../data/programmes";
import { Action, Field } from "./primitives";
import { emptySaved, isStrings, savedKey, useLocal } from "../lib/local";

export function SaveProgramme({ slug }: { slug: string }) {
  const [saved, setSaved] = useLocal(savedKey, emptySaved, isStrings);
  const checked = saved.includes(slug);
  return <button className="action action--outline" aria-pressed={checked} aria-label={checked ? "Remove saved programme" : "Save programme"}
    onClick={() => setSaved((items) => checked ? items.filter((item) => item !== slug) : [...items, slug])}>
    {checked ? <Check size={16} aria-hidden /> : <Bookmark size={16} aria-hidden />}{checked ? "Saved" : "Save"}
  </button>;
}

const formats = [...new Set(programmes.map((p) => p.format))].sort();
const interests = [...new Set(programmes.flatMap((p) => p.skills))].sort();

export function Directory({ explorer = false }: { explorer?: boolean }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [audience, setAudience] = useState("");
  const [skill, setSkill] = useState("");
  const [format, setFormat] = useState("");
  const [eligibility, setEligibility] = useState(false);
  const [compare, setCompare] = useState<string[]>([]);
  const results = programmes.filter((p) =>
    (!category || p.category === category) && (!audience || p.audience.some((a) => a === audience)) &&
    (!skill || p.skills.includes(skill)) && (!format || format === p.format) && (!eligibility || !!p.eligibility) &&
    [p.name, p.description, p.category, p.format, ...p.skills, ...p.audience].join(" ").toLowerCase().includes(query.toLowerCase().trim()));
  const comparing = programmes.filter((p) => compare.includes(p.slug));
  function reset() { setQuery(""); setCategory(""); setAudience(""); setSkill(""); setFormat(""); setEligibility(false); }
  return <div className="wrap content">
    <div className="directory-controls">
      <Field label="Search programmes"><input type="search" placeholder="Search by name or topic" value={query} onChange={(e) => setQuery(e.target.value)} /></Field>
      <Field label="Category"><select value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></Field>
      <Field label="Audience"><select value={audience} onChange={(e) => setAudience(e.target.value)}><option value="">All audiences</option>{audiences.map((item) => <option key={item}>{item}</option>)}</select></Field>
      <Field label="Interest or skill"><select value={skill} onChange={(e) => setSkill(e.target.value)}><option value="">All skills</option>{interests.map((item) => <option key={item}>{item}</option>)}</select></Field>
    </div>
    {explorer && <div className="two">
      <Field label="Format"><select value={format} onChange={(e) => setFormat(e.target.value)}><option value="">All formats</option>{formats.map((item) => <option key={item}>{item}</option>)}</select></Field>
      <label className="choice"><input type="checkbox" checked={eligibility} onChange={(e) => setEligibility(e.target.checked)} /> Show programmes with published eligibility</label>
    </div>}
    <div className="actions"><p role="status">{results.length} {results.length === 1 ? "programme" : "programmes"} found</p><button className="text-link" onClick={reset}>Clear filters</button>{explorer && <span className="mono">{compare.length} / 3 selected to compare</span>}</div>
    {comparing.length > 0 && <section className="panel tone-glacier stack" aria-label="Programme comparison">
      <h2>Compare programmes</h2>
      <table className="compare-table"><thead><tr><th scope="col">Attribute</th>{comparing.map((p) => <th scope="col" key={p.slug}>{p.name}</th>)}</tr></thead>
      <tbody>{["format", "eligibility", "price", "duration"].map((key) => <tr key={key}><th scope="row">{key[0].toUpperCase() + key.slice(1)}</th>{comparing.map((p) => <td key={p.slug}>{p[key as "format" | "eligibility" | "price" | "duration"] ?? "Confirm with InteractUp"}</td>)}</tr>)}</tbody></table>
      <button className="text-link" onClick={() => setCompare([])}>Clear comparison</button>
    </section>}
    <div>{categories.map((group) => {
      const rows = results.filter((p) => p.category === group);
      return rows.length > 0 && <section className="directory-group" key={group} aria-label={group}>
        <div className="mono">{group}</div>
        <div className="directory-list">{rows.map((p) => <article className="directory-row" key={p.slug}>
          <div><h2><a data-programme-link href={"/programmes/" + p.slug + "/"}><span className="programme-link-title">{p.name}</span><MoveUpRight className="title-arrow" size={19} aria-hidden /></a></h2><p>{p.description}</p><p className="mono">{p.audience.join(" / ")} · {p.format}</p></div>
          <div className="actions"><SaveProgramme slug={p.slug} />{explorer && <button className="action action--outline" aria-label={"Compare " + p.name} aria-pressed={compare.includes(p.slug)}
            disabled={compare.length === 3 && !compare.includes(p.slug)} onClick={() => setCompare((items) => items.includes(p.slug) ? items.filter((item) => item !== p.slug) : [...items, p.slug])}>{compare.includes(p.slug) ? "Selected" : "Compare"}</button>}</div>
        </article>)}</div>
      </section>;
    })}</div>
    {!results.length && <p className="note">Try broadening your filters or searching for a different skill.</p>}
    {!explorer && <div className="actions"><Action href="/pathways/" kind="outline">Open Opportunity Explorer</Action></div>}
  </div>;
}
