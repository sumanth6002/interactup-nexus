import { DistrictPlate, EditorialHero, EvidenceLink } from "../../components/editorial";
import { Action } from "../../components/primitives";
import { ImpactGraphic } from "../../components/previews";
import { communityReach, official } from "../../data/official";
import { featuredStories } from "../../data/stories";
import { editorialMetadata } from "../../lib/site-metadata";

export const metadata = editorialMetadata("About InteractUp", "Learn how InteractUp brings students, professionals and founders together through speaking, entrepreneurship and community participation.", "/about/");

export default function About() {
  return <>
    <EditorialHero category="About InteractUp" title="Practise together. Put it to work." lead="InteractUp connects students, professionals and founders through speaking, leadership, entrepreneurship and community participation."
      plate={<DistrictPlate scene="map" caption="InteractUp District · Seven places to explore" eager />}>
      <div className="actions"><Action href="/programmes/">Explore programmes</Action><Action href={official.home} kind="outline" external>Official InteractUp</Action></div>
    </EditorialHero>
    <section className="wrap editorial-section editorial-split" aria-labelledby="about-proof">
      <div><h2 id="about-proof">See the work</h2><p>Explore speaking rounds, practical work and international dialogue through InteractUp’s own reports.</p></div>
      <div>{featuredStories.map((story) => <EvidenceLink story={story} key={story.slug} />)}</div>
    </section>
    <section className="editorial-band" aria-labelledby="about-team">
      <div className="wrap editorial-section editorial-split">
        <h2 id="about-team">National Core Committee</h2><div><p>InteractUp’s official directory publishes information on its student and alumni leadership.</p><Action href={official.committee} kind="text" external>View the official directory</Action></div>
      </div>
    </section>
    <div className="wrap editorial-section">
      <details className="immersion-circuit">
        <summary>Published community reach</summary>
        <div className="editorial-split">
          <p>InteractUp’s website reported {communityReach.members} members and {communityReach.campuses} campus reach in December 2026. The dots illustrate the lower bound of the published campus figure. <a href={official.home}>See the original figures</a>.</p>
          <ImpactGraphic />
        </div>
      </details>
    </div>
    <section className="wrap editorial-section editorial-split" aria-label="Credits">
      <h2>District credits</h2><p>The Janpath textile handcart uses geometry from <a href="https://www.meshy.ai/">Meshy</a>, simplified and recoloured for this site. <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p>
    </section>
  </>;
}
