import { EditorialHero, DistrictPlate } from "../../components/editorial";
import { Explainer } from "../../components/explainer";
import { Action } from "../../components/primitives";
import { BudgetPreview } from "../../components/previews";
import { DelhiRoute } from "../../components/delhi-route";
import { DelhiPhoto } from "../../components/delhi-photo";
import { immersionSteps } from "../../data/journeys";
import { destinations, immersionTerms, money, official } from "../../data/official";
import { editorialMetadata } from "../../lib/site-metadata";

export const metadata = editorialMetadata("New Delhi Immersion", "Plan an InteractUp university cohort in New Delhi with field tasks, workshops and facilitated reflection.", "/immersion/", "colleges");

export default function Immersion() {
  return <>
    <EditorialHero category="University immersion · New Delhi" title="The city is your classroom." lead="Take your cohort into Delhi for live market tasks, workshops and cultural exploration."
      plate={<DistrictPlate scene="immersion" caption="Delhi Immersion · District illustration" eager />}>
      <div className="actions"><Action href="/institutions/">Plan a Delhi cohort</Action><Action href={official.immersion} kind="outline" external>Official programme</Action></div>
    </EditorialHero>

    <section id="programme-terms" className="wrap editorial-section editorial-split" aria-labelledby="programme-terms-title">
      <div><h2 id="programme-terms-title">Published terms</h2><p>InteractUp confirms the final quote based on the itinerary, workshops and accommodation.</p></div>
      <dl className="term-strip">
        <div><dt>Duration</dt><dd>{immersionTerms.minDays}–{immersionTerms.maxDays} days</dd></div>
        <div><dt>Minimum cohort</dt><dd>{immersionTerms.minimum} students</dd></div>
        <div><dt>Per student per day</dt><dd>From {money(immersionTerms.rate)}</dd></div>
      </dl>
      <p className="editorial-source">Source <a href={official.immersion}>InteractUp’s published immersion terms</a></p>
    </section>

    <section className="editorial-band" aria-labelledby="immersion-learning">
      <div className="wrap editorial-section">
        <div className="editorial-section-lead"><h2 id="immersion-learning">From briefing to debrief</h2><p>See how the programme links classroom decisions to fieldwork and faculty reflection.</p></div>
        <Explainer label="Illustrative immersion learning sequence" steps={immersionSteps} />
        <div className="actions"><Action href="/experiences/market/" kind="outline">Try the digital market preview</Action></div>
      </div>
    </section>

    <section className="wrap editorial-section editorial-split" aria-label="Landmarks and budget">
      <DelhiPhoto caption="Illustrated landmarks · New Delhi" sizes="(max-width: 760px) 92vw, 44vw" />
      <BudgetPreview />
    </section>
    <DelhiRoute />
    <section className="wrap editorial-section">
      <details className="immersion-circuit"><summary>See the full list of published Delhi stops</summary><p>Locations depend on your cohort and schedule.</p>
        <ol className="route-index">{destinations.map(([name, description]) => <li key={name}><h3>{name}</h3><p>{description}</p></li>)}</ol>
      </details>
    </section>
  </>;
}
