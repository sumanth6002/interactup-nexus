import { ArrowUpRight } from "lucide-react";
import { DistrictPlate, EditorialHero, EvidenceLink } from "../../components/editorial";
import { Action } from "../../components/primitives";
import { featuredStories, stories, storyHref } from "../../data/stories";
import { editorialMetadata } from "../../lib/site-metadata";

export const metadata = editorialMetadata("Events & Stories", "Explore InteractUp’s competitions, sessions and international initiatives through original recaps and announcements.", "/stories/", "stories");

export default function Stories() {
  const [lead, ...more] = featuredStories;
  return <>
    <div className="stories-masthead">
      <EditorialHero category="Events & Stories" title="See InteractUp" accent="in action." lead="Explore what people practise, build and discuss through InteractUp’s programmes."
        plate={<DistrictPlate scene="arena" caption="Speaking Arena · District illustration" eager />}>
        <div className="actions"><Action href="#featured">Explore stories</Action><Action href="/opportunities/" kind="outline">Check competitions</Action></div>
      </EditorialHero>
    </div>

    <section id="featured" className="wrap editorial-section story-feature" aria-label="Featured stories">
      <article className="story-lead">
        <p className="editorial-kicker">{lead.category} · {lead.date}</p>
        <h2>{lead.title}</h2>
        <p>{lead.summary}</p>
        <Action href={storyHref(lead.slug)}>Read the story</Action>
      </article>
      <div className="story-feature-list">
        {more.map((story) => <article key={story.slug}>
          <EvidenceLink story={story} />
          <p>{story.summary}</p>
        </article>)}
      </div>
    </section>

    <section className="editorial-band" aria-labelledby="archive-title">
      <div className="wrap editorial-section">
        <div className="editorial-section-lead"><h2 id="archive-title">Explore the archive</h2>
          <p>Recaps, announcements and published competition formats from InteractUp’s channels.</p></div>
        <ul className="story-index">
          {stories.slice(featuredStories.length).map((story) => <li key={story.slug}>
            <a href={storyHref(story.slug)}>
              <span className="story-index-status">{story.category}<small>{story.status}</small></span>
              <span><strong>{story.title}</strong><small>{story.summary}</small></span>
              <ArrowUpRight aria-hidden size={20} />
            </a>
          </li>)}
        </ul>
        <Action href="/opportunities/" kind="text">View application windows</Action>
      </div>
    </section>
  </>;
}
