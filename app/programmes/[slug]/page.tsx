import { notFound } from "next/navigation";
import { programmes } from "../../../data/programmes";
import { official } from "../../../data/official";
import { Action, PageHeader, Stat } from "../../../components/primitives";
import { SaveProgramme } from "../../../components/directory";
export const dynamicParams = false;
export const generateStaticParams = () => programmes.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const programme = programmes.find((p) => p.slug === slug);
  return programme ? { title: programme.name, description: programme.description } : {};
}

export default async function Programme({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = programmes.find((entry) => entry.slug === slug);
  if (!p) notFound();
  return <div className="programme-detail">
    <PageHeader label={p.category} title={p.name} copy={p.description} tone={p.category === "Institutional" ? "butter" : "glacier"}>
      <div className="actions"><SaveProgramme slug={p.slug} />{p.preview && <Action href={p.preview}>Explore the preview</Action>}</div>
    </PageHeader>
    <section className="wrap content panels">
      <div className="stack"><h2>Where it fits</h2><div className="two"><Stat label="Audience" value={p.audience.join(" / ")} /><Stat label="Format" value={p.format} /></div>
      <h3>Skills to explore</h3><p>{p.skills.join(" · ")}</p><p className="note">Skill tags help you browse related programmes.</p><a className="text-link" href={p.source}>Official programme source ↗</a></div>
      <div className="panel stack tone-glacier"><h2>Participation</h2><dl>
        <dt>Eligibility</dt><dd>{p.eligibility ?? "Confirm with InteractUp"}</dd>
        <dt>Price</dt><dd>{p.price ?? "Confirm with InteractUp"}</dd>
        <dt>Duration</dt><dd>{p.duration ?? "Confirm with InteractUp"}</dd>
      </dl><Action href={p.registration ?? official.contact} external>{p.registration ? "Open official registration" : "Ask InteractUp"}</Action><Action href="/programmes/" kind="outline">All programmes</Action></div>
    </section>
  </div>;
}
