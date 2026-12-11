import { Action, PageHeader, Stat } from "../../components/primitives";
import { ImpactGraphic } from "../../components/previews";
import { communityReach, official } from "../../data/official";
export const metadata = { title: "About", description: "Learn about InteractUp’s mission, campus reach and National Core Committee." };
export default function About() {
  return <><PageHeader label="About InteractUp" title="Experience your potential." copy="InteractUp connects students, working professionals and founders through public speaking, career development, entrepreneurship and community participation." tone="cherry" />
  <section className="wrap content panels"><div className="stack"><h2>Community reach</h2><p>InteractUp brings people together through peer learning, field projects, campus partnerships and international youth exchanges.</p>
    <div className="two"><Stat label="Community members across India" value={communityReach.members} /><Stat label="Campus reach" value={communityReach.campuses} /></div>
    <p className="source-note">Figures published by InteractUp. <a href={official.home}>View the source</a></p>
    <div className="actions"><Action href="/programmes/" kind="outline">See the programme directory</Action><Action href="/opportunities/#event-recaps" kind="text">Explore event recaps</Action></div></div><ImpactGraphic /></section>
  <section className="tone-glacier"><div className="wrap content stack"><h2>National Core Committee</h2><p>Students and alumni help run programmes and coordinate campus partnerships. See the official directory for published profiles and tenure information.</p><Action href={official.committee} kind="outline" external>View the official committee directory</Action></div></section>
  <section className="wrap content stack"><h2>District credits</h2><p>The Janpath textile handcart was generated with <a href="https://www.meshy.ai/">Meshy</a> and simplified and recolored for this site. <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p></section></>;
}
