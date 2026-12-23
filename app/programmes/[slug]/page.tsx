import { notFound } from "next/navigation";
import { programmes } from "../../../data/programmes";
import { official } from "../../../data/official";
import { stories } from "../../../data/stories";
import { Action, PageHeader } from "../../../components/primitives";
import { EvidenceLink } from "../../../components/editorial";
import { SaveProgramme } from "../../../components/directory";
import { editorialMetadata } from "../../../lib/site-metadata";

export const dynamicParams = false;
export const generateStaticParams = () => programmes.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const programme = programmes.find((item) => item.slug === slug);
  return programme ? editorialMetadata(programme.name, programme.description, `/programmes/${slug}/`) : {};
}

export default async function Programme({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const programme = programmes.find((entry) => entry.slug === slug);
  if (!programme) notFound();

  const details = [
    ["Eligibility", programme.eligibility],
    ["Price", programme.price],
    ["Duration", programme.duration],
  ].filter(([, value]) => value);
  const examples = stories.filter((item) => item.programme === slug).slice(0, 3);
  const college = slug === "college-chapters";
  const application = programme.registration ?? official.contact;
  return <div className="programme-detail">
    <PageHeader label={programme.category} title={programme.name} copy={programme.description} tone={programme.category === "Institutional" ? "butter" : "glacier"}>
      <div className="actions">
        {college ? <Action href="/colleges/">Explore the college offer</Action>
          : <Action href={application} external>{programme.registration ? "Open official registration" : "Ask InteractUp"}</Action>}
        <SaveProgramme slug={programme.slug} />
      </div>
    </PageHeader>
    <section className="wrap content stack">
      <h2>At a glance</h2>
      <dl className="programme-facts">
        <div><dt>Audience</dt><dd>{programme.audience.join(", ")}</dd></div>
        <div><dt>Format</dt><dd>{programme.format}</dd></div>
        {details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <p className="note">{programme.skills.join(" · ")}</p>
      {programme.registration === official.startup && <p className="note">The published form may require sign-in. <a href={official.contact}>Ask about founder opportunities</a>.</p>}
      <div className="actions">
        {programme.preview && <Action href={programme.preview} kind="outline">{college ? "Draft a chapter proposal" : "Explore the preview"}</Action>}
        <Action href={programme.source} external kind="text">Official programme source</Action>
      </div>
    </section>
    {examples.length > 0 && <section className="wrap content programme-evidence" aria-label="Related stories">
      <h2>See it in action</h2>
      {examples.map((story) => <EvidenceLink key={story.slug} story={story} />)}
    </section>}
    <div className="wrap content"><Action href="/programmes/" kind="text">All programmes</Action></div>
  </div>;
}
