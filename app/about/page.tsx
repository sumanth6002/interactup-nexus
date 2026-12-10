import { Action, PageHeader } from "../../components/primitives";
import { ImpactGraphic } from "../../components/previews";
import { official } from "../../data/official";
export const metadata = { title: "About", description: "Learn about InteractUp’s mission, campus reach and National Core Committee." };
export default function About() {
  return <><PageHeader label="About InteractUp" title="Experience your potential." copy="InteractUp connects students, working professionals and founders through public speaking, career development, entrepreneurship and community participation." tone="cherry" />
  <section className="wrap content panels"><div className="stack"><h2>Room to grow</h2><p>InteractUp is described by the hackathon organiser as a national-level youth NGO. Its work spans peer learning, field projects, campus partnerships and international youth exchanges.</p><p>The public directory lists 13 core initiatives and publishes a reach of 45+ campuses. The organisation’s web pages use different membership counts.</p><Action href="/programmes/" kind="outline">See the programme directory</Action></div><ImpactGraphic /></section>
  <section className="tone-glacier"><div className="wrap content stack"><h2>National Core Committee</h2><p>Students and alumni help run programmes and coordinate campus partnerships. InteractUp maintains committee profiles by tenure. Its public directory marks some roster information as under curation.</p><Action href={official.home} kind="outline" external>Official community site</Action></div></section>
  <section className="wrap content stack"><h2>District credits</h2><p>The Janpath textile handcart was generated with <a href="https://www.meshy.ai/">Meshy</a> and simplified and recolored for this site. <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p></section></>;
}
