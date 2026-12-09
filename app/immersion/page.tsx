import { Action, PageHeader, SectionMark, Stat } from "../../components/primitives";
import { BudgetPreview } from "../../components/previews";
import { DelhiRoute } from "../../components/delhi-route";
import { DelhiPhoto } from "../../components/delhi-photo";
import { destinations, immersionTerms, money, official } from "../../data/official";

export const metadata = { title: "New Delhi Immersion", description: "Explore InteractUp’s experiential learning programme for university cohorts in New Delhi." };
export default function Immersion() {
  return <><PageHeader label="University immersion · New Delhi" title="The city is your classroom." copy="Take a university cohort beyond the campus for live market tasks, team challenges, workshops and Delhi’s built heritage.">
    <div className="actions"><Action href="/institutions/">Plan for your institution</Action><Action href={official.immersion} kind="outline" external>Official programme</Action></div>
  </PageHeader>
  <section className="tone-glacier"><div className="wrap content delhi-art"><DelhiPhoto caption="Illustrated landmarks · New Delhi" sizes="(max-width: 640px) 92vw, 48vw" />
    <div className="stack"><SectionMark>IN THE FIELD</SectionMark><h2>From briefing to debrief.</h2><p>The published programme pairs live problem-solving with facilitated reflection and faculty insights. AdMack, Business Pitch and the Spotlight Arena are among its workshop formats.</p>
      <section id="programme-terms" className="stack" aria-labelledby="programme-terms-title">
        <h3 id="programme-terms-title">Published terms</h3>
        <div className="three"><Stat label="Duration" value={`${immersionTerms.minDays}–${immersionTerms.maxDays} days`} /><Stat label="Minimum cohort" value={`${immersionTerms.minimum} students`} /><Stat label="Per student per day" value={`From ${money(immersionTerms.rate)}`} /></div>
        <p className="note">InteractUp confirms the final quote based on accommodation, selected workshops, and industry visits. <a href={official.immersion}>View the original programme listing</a>.</p>
      </section>
      <Action href="/experiences/market/" kind="outline">Play the market preview</Action>
    </div>
  </div></section>
  <DelhiRoute />
  <section className="wrap content panels"><div><h2>Field notes from Delhi</h2><p>Published stops are tailored to your cohort and schedule.</p><ol className="route-index">{destinations.map(([name, description]) => <li key={name}><h3>{name}</h3><p>{description}</p></li>)}</ol></div><BudgetPreview /></section></>;
}
