import { official, projects } from "../../data/official";
import { Action, PageHeader } from "../../components/primitives";

export const metadata = { title: "Company & Brand Partnerships", description: "Partner with InteractUp on field research, campus activations, audits and managed competitions." };

export default function Partners() {
  const enquiry = official.contact + "?text=" + encodeURIComponent("Hello, I’d like to discuss a company or brand partnership with InteractUp.");
  return <>
    <PageHeader label="Companies & brands" title="Put a brief in the field." copy="Collaborate with InteractUp’s multidisciplinary student cohorts on research, outreach, audits and competitions." tone="butter">
      <div className="actions"><Action href={enquiry} external>Discuss a partnership</Action><Action href="/live-projects/" kind="outline">See past projects</Action></div>
    </PageHeader>
    <section className="wrap content stack" aria-labelledby="partner-tracks">
      <h2 id="partner-tracks">Ways to collaborate</h2>
      <div className="dossier">{projects.map((project) => <details key={project.name}><summary>{project.name}</summary><p><span className="mono">{project.type}</span>{project.text}</p></details>)}</div>
      <p>Share your brief, locations, timing and deliverables. InteractUp confirms available cohorts and scope.</p>
      <Action href={official.home} kind="text" external>Read InteractUp’s project and partnership information</Action>
    </section>
  </>;
}
