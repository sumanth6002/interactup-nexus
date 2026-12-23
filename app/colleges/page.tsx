import { ArrowUpRight } from "lucide-react";
import { EditorialHero, DistrictPlate, EvidenceLink, JumpAction } from "../../components/editorial";
import { Explainer } from "../../components/explainer";
import { Action } from "../../components/primitives";
import { campusLearningSteps, chapterSteps, immersionSteps } from "../../data/journeys";
import { immersionTerms, money, official } from "../../data/official";
import { stories } from "../../data/stories";
import { editorialMetadata } from "../../lib/site-metadata";

export const metadata = editorialMetadata("For Colleges", "Start an InteractUp campus chapter or plan a faculty-led New Delhi immersion.", "/colleges/", "colleges");

const chapterEnquiry = official.contact + "?text=" + encodeURIComponent(
  "Hello InteractUp, I’d like to discuss a campus chapter. Could we discuss the first activity, roles and what support is available?",
);

export default function Colleges() {
  return <>
    <EditorialHero category="For colleges" title="Bring InteractUp" accent="to campus." lead="Build a student-led chapter around speaking practice, campus competitions and practical projects."
      plate={<DistrictPlate scene="campus" caption="Campus Commons · District illustration" eager />}>
      <div className="actions"><JumpAction href="#chapter-journey">Explore the chapter journey</JumpAction><Action href="#delhi-cohort" kind="outline">Plan a Delhi cohort</Action></div>
    </EditorialHero>

    <section className="wrap editorial-section editorial-split" aria-labelledby="chapter-benefits">
      <div>
        <p className="editorial-kicker">Campus chapters</p>
        <h2 id="chapter-benefits">Give students a place to practise and lead.</h2>
        <p>A campus club gives students a place to run activities, try new roles and explore opportunities beyond their own campus.</p>
      </div>
      <dl className="offer-lines">
        <div><dt>Start with practice</dt><dd>InteractUp publishes campus competitions and campus collaboration on student skill development.</dd></div>
        <div><dt>Connect to real work</dt><dd>Explore campus live projects and curated internship opportunities. Availability and selection depend on the opportunity.</dd></div>
        <div><dt>Learn beyond campus</dt><dd>Selected students can explore international delegation pathways. Institutions can request a separate, paid Delhi immersion.</dd></div>
        <div><dt>Agree support early</dt><dd>The published chapter route involves InteractUp’s National Committees. Ask the team to confirm activities, responsibilities and the support available to your campus.</dd></div>
      </dl>
      <p className="editorial-source">Source <a href={official.home}>InteractUp’s published chapter offer <ArrowUpRight aria-hidden size={14} /></a></p>
    </section>

    <section id="chapter-journey" className="editorial-band" aria-labelledby="chapter-journey-title">
      <div className="wrap editorial-section">
        <div className="editorial-section-lead">
          <h2 id="chapter-journey-title">How a chapter could start</h2>
          <p>Illustrative launch journey. Agree onboarding, activities and support with InteractUp and your college.</p>
        </div>
        <Explainer steps={chapterSteps} label="Illustrative chapter launch journey" />
      </div>
    </section>

    <section className="wrap editorial-section" aria-labelledby="chapter-learning">
      <div className="editorial-section-lead"><h2 id="chapter-learning">From campus practice to real work</h2>
        <p>One way a chapter could connect its first session to InteractUp’s wider opportunities.</p></div>
      <Explainer steps={campusLearningSteps} label="Illustrative campus learning pathway" />
    </section>

    <section className="wrap editorial-section editorial-split" aria-labelledby="chapter-contact">
      <div>
        <h2 id="chapter-contact">Where to begin</h2>
        <p>Bring a campus goal and a first activity to the conversation.</p>
        <Action href={chapterEnquiry} external>Discuss a chapter on WhatsApp</Action>
      </div>
      <div className="path-lines">
        <a href="/community/chapter/"><span><strong>Student organisers</strong><small>Draft a first event and an outreach note for faculty.</small></span><ArrowUpRight aria-hidden /></a>
        <a href="#chapter-journey"><span><strong>Faculty leads</strong><small>Review how a club could start and identify what your students need.</small></span><ArrowUpRight aria-hidden /></a>
        <a href="#delhi-cohort"><span><strong>Institutional decision-makers</strong><small>Review the cohort terms and plan a faculty-led field programme.</small></span><ArrowUpRight aria-hidden /></a>
      </div>
    </section>

    <section id="delhi-cohort" className="editorial-band immersion-offer" aria-labelledby="delhi-cohort-title">
      <div className="wrap editorial-section">
        <div className="editorial-split">
          <div>
            <p className="editorial-kicker">Institutional immersion · New Delhi</p>
            <h2 id="delhi-cohort-title">Take learning into the field.</h2>
            <p>The published programme includes applied challenges, facilitated debriefs and a qualitative cohort summary for faculty.</p>
          </div>
          <dl className="term-strip">
            <div><dt>Duration</dt><dd>{immersionTerms.minDays}–{immersionTerms.maxDays} days</dd></div>
            <div><dt>Cohort</dt><dd>{immersionTerms.minimum}+ students</dd></div>
            <div><dt>Per student per day</dt><dd>From {money(immersionTerms.rate)}</dd></div>
          </dl>
        </div>
        <Explainer label="Illustrative Delhi learning sequence" steps={immersionSteps} />
        <div className="actions">
          <Action href="/institutions/">Open Delhi Immersion Planner</Action>
          <Action href="/immersion/" kind="outline">Explore the Delhi programme</Action>
          <Action href={official.immersion} external kind="text">Published terms</Action>
        </div>
        <p className="editorial-source">Final quotes depend on the agreed itinerary and inclusions.</p>
      </div>
    </section>

    <section className="wrap editorial-section editorial-split" aria-labelledby="college-proof">
      <h2 id="college-proof">See an InteractUp initiative in action</h2>
      <EvidenceLink story={stories[0]} />
    </section>
  </>;
}
