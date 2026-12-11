import { Action, PageHeader } from "../../components/primitives";
import { official, projects } from "../../data/official";
export const metadata = { title: "Fieldwork & Live Project Tracks", description: "Past field audits and InteractUp’s published project collaboration tracks." };
export default function Projects() {
  return <><PageHeader label="Fieldwork & partnerships" title="Live Projects." copy="InteractUp’s published project tracks pair student cohorts with structured, on-the-ground industry assignments." tone="butter" />
  <section className="wrap content panels"><div className="dossier">{projects.map((project) => <details key={project.name}><summary>{project.name}</summary><p><span className="mono">{project.type}</span>{project.text}</p></details>)}</div>
  <div className="stack"><h2>Work with a cohort</h2><p>Ask about research, student outreach, audits and managed competitions. InteractUp confirms current openings and project scope.</p><Action href="/partners/">Explore brand partnerships</Action><Action href={official.home} external kind="text">Read the official project archive</Action></div></section></>;
}
