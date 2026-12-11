import { CompetitionList } from "../../components/competition-list";
import { Action, PageHeader } from "../../components/primitives";
import { eventRecaps, official } from "../../data/official";

export const metadata = { title: "Competitions & Events", description: "Find InteractUp competitions, official registrations and recaps from past events." };

export default function Opportunities() {
  return <>
    <PageHeader label="Competitions & events" title="Take the floor." copy="Find a challenge to enter, a community session to join or an event to watch back." tone="butter" />
    <CompetitionList />
    <section className="tone-glacier" aria-labelledby="event-channels"><div className="wrap content stack">
      <h2 id="event-channels">Workshops and community sessions</h2>
      <p>Find the latest dates for speaking practice, peer meetups and workshops in InteractUp’s official channels.</p>
      <div className="actions"><Action href={official.whatsapp} external>Get event updates</Action><Action href={official.applications} kind="outline" external>Official application portal</Action></div>
    </div></section>
    <section className="wrap content stack" id="event-recaps" aria-labelledby="recap-heading">
      <h2 id="recap-heading">From past events</h2>
      <ul className="opportunity-list">{eventRecaps.map(({ title, type, description, href }) => <li className="panel stack" key={href}>
        <p className="section-mark">{type}</p><h3>{title}</h3><p>{description}</p>
        <Action href={href} kind="outline" external>Open the official post <span className="sr-only">for {title}</span></Action>
      </li>)}</ul>
      <Action href={official.home} kind="text" external>Explore the Live Experience Gallery on InteractUp’s site</Action>
    </section>
  </>;
}
