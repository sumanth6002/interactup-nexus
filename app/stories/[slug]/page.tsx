import { notFound } from "next/navigation";
import { EditorialHero, OriginalMedia } from "../../../components/editorial";
import { Explainer } from "../../../components/explainer";
import { Action } from "../../../components/primitives";
import { diplomacySteps, pitchSteps, speakingSteps } from "../../../data/journeys";
import { programmes } from "../../../data/programmes";
import { stories, storyHref } from "../../../data/stories";
import { editorialMetadata } from "../../../lib/site-metadata";

export const dynamicParams = false;
export const generateStaticParams = () => stories.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const story = stories.find((item) => item.slug === slug);
  return story ? editorialMetadata(story.title, story.summary, storyHref(slug), "stories") : {};
}

export default async function StoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const story = stories.find((item) => item.slug === slug);
  if (!story) notFound();

  const programme = programmes.find((item) => item.slug === story.programme);
  const explanation = slug === "brics-diplomatic-championship" ? [diplomacySteps, "How the diplomacy simulation works"] as const
    : slug === "intense-speaking-battle" ? [speakingSteps, "How speaking practice works"] as const
    : slug === "shark-tank-challenge" ? [pitchSteps, "How the product challenge works"] as const : null;

  return <>
    <EditorialHero category={story.status + " · " + story.date} title={story.title} lead={story.summary}>
      <div className="actions"><Action href="/stories/" kind="outline">All stories</Action></div>
    </EditorialHero>
    <article className="wrap editorial-section story-article">
      <div className="editorial-split">
        <div><h2>What to know</h2><p>{story.context}</p></div>
        <div className="story-sources">
          <p className="editorial-kicker">Original sources</p>
          <Action href={story.source.href} external kind="text">{story.source.label}</Action>
          {story.extra && <Action href={story.extra.href} external kind="text">{story.extra.label}</Action>}
          {story.media && <OriginalMedia media={story.media} caption="Original InteractUp media. Opens on the publisher’s site." />}
        </div>
      </div>
      {explanation && <section className="story-explanation">
        <h2>{explanation[1]}</h2><p>Illustrated format based on InteractUp’s published material.</p>
        <Explainer steps={explanation[0]} label={explanation[1]} />
      </section>}
      {programme && <div className="actions"><Action href={"/programmes/" + programme.slug + "/"}>Explore {programme.name}</Action></div>}
    </article>
  </>;
}
