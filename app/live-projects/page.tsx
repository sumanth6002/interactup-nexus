import { EditorialHero, EvidenceLink } from "../../components/editorial";
import { Action } from "../../components/primitives";
import { official, projects } from "../../data/official";
import { stories } from "../../data/stories";
import { editorialMetadata } from "../../lib/site-metadata";

export const metadata = editorialMetadata("Fieldwork & Live Project Tracks", "Explore InteractUp’s published past audits and live project collaboration tracks.", "/live-projects/", "brands");

export default function Projects() {
  return <>
    <EditorialHero category="Live projects" title="Work beyond the classroom." lead="Explore past field audit work and the project tracks InteractUp publishes for collaboration.">
      <div className="actions"><Action href="/partners/">Discuss a field project</Action></div>
    </EditorialHero>
    <section className="wrap editorial-section editorial-split" aria-labelledby="audit-history">
      <div><h2 id="audit-history">Published past projects</h2><p>InteractUp reports completing these categories of fieldwork.</p></div>
      <dl className="offer-lines">{projects.filter((project) => project.type === "Past project").map((project) =>
        <div key={project.name}><dt>{project.name}</dt><dd>{project.text}</dd></div>)}</dl>
      <p className="editorial-source">Source <a href={official.home}>InteractUp’s project information</a></p>
    </section>
    <section className="editorial-band" aria-labelledby="project-tracks">
      <div className="wrap editorial-section editorial-split">
        <div><h2 id="project-tracks">Explore a collaboration</h2><p>Ask about current scope or openings. InteractUp confirms project availability.</p></div>
        <dl className="offer-lines">{projects.filter((project) => project.type === "Published track").map((project) =>
          <div key={project.name}><dt>{project.name}</dt><dd>{project.text}</dd></div>)}</dl>
      </div>
    </section>
    <section className="wrap editorial-section editorial-split" aria-label="Related story">
      <h2>From brief to pitch</h2><EvidenceLink story={stories[2]} />
    </section>
  </>;
}
