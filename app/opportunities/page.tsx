import { CompetitionList } from "../../components/competition-list";
import { EditorialHero, EvidenceLink } from "../../components/editorial";
import { Action } from "../../components/primitives";
import { official } from "../../data/official";
import { featuredStories } from "../../data/stories";
import { editorialMetadata } from "../../lib/site-metadata";

export const metadata = editorialMetadata("Competitions & Events", "Check InteractUp’s published competition application windows and official event channels.", "/opportunities/", "stories");

export default function Opportunities() {
  return <>
    <EditorialHero category="Competitions & events" title="Find your next challenge." lead="See published registration windows and find InteractUp’s workshop and community updates.">
      <div className="actions"><Action href="#competition-heading">Check application windows</Action><Action href="/stories/" kind="outline">Explore stories</Action></div>
    </EditorialHero>
    <CompetitionList />
    <section id="event-recaps" className="editorial-band" aria-labelledby="watch-title">
      <div className="wrap editorial-section editorial-split">
        <div><h2 id="watch-title">From past events</h2><p>Read a recap or find the original speaking and leadership clips.</p>
          <Action href="https://interactup.in/gallery" kind="text" external>Official video gallery</Action></div>
        <div>{featuredStories.slice(0, 2).map((story) => <EvidenceLink key={story.slug} story={story} />)}</div>
      </div>
    </section>
    <section className="wrap editorial-section" aria-labelledby="event-channels">
      <h2 id="event-channels">Workshops and community sessions</h2>
      <div className="actions"><Action href={official.applications} external>Official application portal</Action><Action href={official.whatsapp} kind="outline" external>Get community updates</Action></div>
    </section>
  </>;
}
