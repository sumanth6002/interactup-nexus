import { DistrictPlate, EditorialHero, EvidenceLink, JumpAction } from "../../components/editorial";
import { Explainer } from "../../components/explainer";
import { PartnershipBrief } from "../../components/partnership-brief";
import { Action } from "../../components/primitives";
import { brandSteps } from "../../data/journeys";
import { official, projects } from "../../data/official";
import { stories } from "../../data/stories";
import { editorialMetadata } from "../../lib/site-metadata";

export const metadata = editorialMetadata("For Brands", "Explore fieldwork, campus engagement and competition collaborations with InteractUp.", "/partners/", "brands");

export default function Partners() {
  return <>
    <EditorialHero category="For companies and brands" title="Put a brief" accent="in the field."
      lead="Work with InteractUp on field research, campus engagement and student competitions."
      plate={<DistrictPlate scene="workshop" caption="Project Workshop · District illustration" eager />}>
      <div className="actions"><JumpAction href="#project-brief">Prepare a project brief</JumpAction><Action href="#past-work" kind="outline">See published work</Action></div>
    </EditorialHero>

    <section className="wrap editorial-section editorial-split" aria-labelledby="brand-capabilities">
      <div><h2 id="brand-capabilities">What you can scope</h2><p>Define the question you want answered, the audience you want to reach or the challenge you want students to solve.</p></div>
      <dl className="offer-lines">
        <div><dt>Fieldwork and research</dt><dd>Customer experience audits, fixed-asset and stock checks, field surveys and youth research.</dd></div>
        <div><dt>Campus engagement</dt><dd>Campus outreach, product activations and youth awareness initiatives.</dd></div>
        <div><dt>Competitions and branded challenges</dt><dd>Case, pitch or other managed competitions with a clear brief and judging criteria.</dd></div>
      </dl>
      <p className="editorial-source">Source <a href={official.home}>InteractUp’s published collaboration tracks</a></p>
    </section>

    <section className="editorial-band" aria-labelledby="brand-process">
      <div className="wrap editorial-section">
        <div className="editorial-section-lead"><h2 id="brand-process">From brief to reviewed deliverable</h2>
          <p>Illustrative collaboration. InteractUp confirms feasibility, scope and deliverables with you.</p></div>
        <Explainer label="Illustrative brand collaboration process" steps={brandSteps} />
      </div>
    </section>

    <section id="past-work" className="wrap editorial-section editorial-split" aria-labelledby="brand-evidence">
      <div><p className="editorial-kicker">Past work</p><h2 id="brand-evidence">Published fieldwork and event execution</h2><p>Explore InteractUp’s published audit work and see how it ran a national speaking competition.</p></div>
      <div className="brand-proof">
        <ul>{projects.filter((project) => project.type === "Past project").map((project) => <li key={project.name}>{project.name}</li>)}</ul>
        <Action href="/live-projects/" kind="text">Explore past projects</Action>
        <EvidenceLink story={stories[1]} label="InteractUp-organised competition" />
      </div>
    </section>

    <section id="project-brief" className="editorial-band" aria-labelledby="brand-enquiry">
      <div className="wrap editorial-section">
        <div className="editorial-section-lead"><h2 id="brand-enquiry">Prepare a project brief</h2><p>Choose a work area and describe what you need. You can copy the draft or continue to InteractUp’s official contact.</p></div>
        <PartnershipBrief />
      </div>
    </section>
  </>;
}
