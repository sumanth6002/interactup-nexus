import Image from "next/image";
import { ArrowDown, ArrowUpRight, Asterisk, MoveUpRight } from "lucide-react";
import { Action, SectionMark, Ribbon } from "../components/primitives";
import { HeroDepth } from "../components/hero-depth";
import { ScrollJourney } from "../components/scroll-journey";
import { DocumentaryPrint } from "../components/documentary-print";
import { DelhiPhoto } from "../components/delhi-photo";
import { MarketGateway } from "../components/market-gateway";
import { ImpactGraphic, LabPreview, BudgetPreview, PathPreview } from "../components/previews";
import { categories, labs, programmes } from "../data/programmes";
import { official, projects } from "../data/official";

const featured = ["fluency", "live-projects", "startup-group", "connect-circle"].map((slug) => programmes.find((entry) => entry.slug === slug)!);

export default function Home() {
  return <><MarketGateway /><div className="home-journey">
    <section className="hero tone-glacier" id="intro">
      <div className="wrap hero-wrap">
        <div className="hero-copy">
          <SectionMark>THE INTERACTUP EXPERIENCE</SectionMark>
          <h2 className="hero-title"><span>Potential</span><span className="second-line">in <em>motion.</em></span></h2>
          <p>Find your voice. Put ideas to work. Grow with a community of students, professionals and founders across India.</p>
          <div className="actions"><Action href="/programmes/">Explore programmes</Action><Action href="/join/" kind="outline">Join InteractUp</Action></div>
        </div>
        <HeroDepth>
          <div className="poster"><picture className="cover-print">
            <source media="(max-width: 640px)" srcSet="/media/megaphone-small.webp 560w, /media/megaphone.webp 1080w" sizes="85vw" />
            <Image src="/media/megaphone.webp" width={1080} height={1080} alt="A hand raises a halftone cherry megaphone in front of a yellow sun." />
          </picture></div>
          <Asterisk className="hero-spark" size={64} strokeWidth={1.4} aria-hidden />
        </HeroDepth>
        <div className="hero-baseline"><a href="#impact"><ArrowDown size={16} aria-hidden /> Scroll to explore</a>
          <div className="journey-origin" aria-hidden="true"><Ribbon fine /></div>
          <a href="/experiences/">Try the Experience Lab <ArrowUpRight size={16} aria-hidden /></a>
        </div>
      </div>
    </section>

    <section data-journey-chapter id="impact" className="tone-snow section impact">
      <div className="wrap impact-layout">
        <div><SectionMark>THE INTERACTUP NETWORK</SectionMark><h2>Growth takes <em>company.</em></h2>
          <div className="impact-stats"><div><b>45+</b><span>Campuses in InteractUp’s published reach</span></div><div><b>13</b><span>Initiatives in the official directory</span></div></div>
          <p className="source-note">Source checked 8 December 2026. <a href={official.home}>InteractUp’s published footprint <ArrowUpRight size={13} aria-hidden /></a></p>
        </div>
        <ImpactGraphic />
      </div>
    </section>

    <section data-journey-chapter className="doc-section tone-cherry section">
      <div className="wrap documentary documentary-pin">
        <DocumentaryPrint />
        <div className="doc-copy"><SectionMark>LEARNING BY DOING</SectionMark><h2>Take the floor.<br /><em>Then take it further.</em></h2><p>Start with an impromptu talk or a peer discussion. Bring the same skills to a field project, a business pitch or a live market in Delhi. InteractUp creates room for young people to take on work they can learn from together.</p>
          <Action href="/about/" kind="outline">Meet InteractUp</Action></div>
      </div>
    </section>

    <section data-journey-chapter className="section programme-section tone-snow">
      <div className="wrap"><div className="section-head"><div><SectionMark>PROGRAMME INDEX</SectionMark><h2>Find your <em>way in.</em></h2></div><Action href="/programmes/" kind="outline">All programmes</Action></div>
        <div className="home-index">
          {featured.map((entry, i) => <div className="home-index-row" key={entry.slug}>
            <span className="mono">{String(i + 1).padStart(2, "0")}</span><a data-programme-link href={"/programmes/" + entry.slug + "/"}><strong><span className="programme-link-title">{entry.name}</span><MoveUpRight className="title-arrow" size={19} aria-hidden /></strong><span>{entry.category} · {entry.audience.join(" / ")}</span></a><p>{entry.description}</p>{entry.preview && <a className="text-link row-preview" href={entry.preview}>Try preview <MoveUpRight size={15} aria-hidden /></a>}
          </div>)}
        </div>
        <details className="home-index-full"><summary>Browse the full programme index</summary>
          {categories.map((category) => <div key={category} className="directory-group"><p className="mono">{category}</p>
            {programmes.filter((entry) => entry.category === category).map((entry) => <div className="home-index-row" key={entry.slug}>
              <span aria-hidden="true">↳</span><a data-programme-link href={"/programmes/" + entry.slug + "/"}><strong><span className="programme-link-title">{entry.name}</span><MoveUpRight className="title-arrow" size={19} aria-hidden /></strong><span>{entry.audience.join(" / ")}</span></a><p>{entry.description}</p>{entry.preview && <a className="text-link row-preview" href={entry.preview}>Try preview <MoveUpRight size={15} aria-hidden /></a>}
            </div>)}
          </div>)}
        </details>
      </div>
    </section>

    <section data-journey-chapter className="section lab-section tone-ink">
      <div className="wrap"><div className="section-head"><div><SectionMark>EXPERIENCE LAB</SectionMark><h2>Don’t just imagine it.<br /><em>Experience it.</em></h2></div><Action href="/experiences/" kind="outline">Enter the Lab</Action></div>
      <LabPreview />
      <div className="lab-rail">{labs.map((lab) => <a href={"/experiences/" + lab.id + "/"} key={lab.id}>{lab.name}<ArrowUpRight size={16} aria-hidden /></a>)}</div></div>
    </section>

    <section data-journey-chapter className="section project-section tone-butter">
      <div className="wrap projects-home"><div><SectionMark>LIVE PROJECTS</SectionMark><h2>Beyond the <em>textbook.</em></h2><p>From customer experience to inventory checks, InteractUp’s project tracks put students in real fieldwork settings.</p><Action href="/live-projects/">Open the project files</Action></div>
      <div className="dossier">{projects.slice(0, 3).map((project, i) => <details key={project.name} open={i === 0 ? true : undefined}><summary><span>{String(i + 1).padStart(2, "0")}</span>{project.name}</summary><p><span className="mono">{project.type}</span> {project.text}</p></details>)}</div></div>
    </section>

    <section data-journey-chapter className="section immersion-section tone-glacier">
      <div className="wrap"><div className="section-head"><div><SectionMark>UNIVERSITY IMMERSION · NEW DELHI</SectionMark><h2>The city is your <em>classroom.</em></h2></div><Action href="/immersion/" kind="outline">Explore Delhi immersion</Action></div>
        <div className="immersion-home"><DelhiPhoto caption="New Delhi · Architectural illustration" sizes="(max-width: 720px) 94vw, 54vw" /><BudgetPreview /></div>
      </div>
    </section>

    <section data-journey-chapter className="section pathway-section tone-snow"><div className="wrap"><div className="section-head"><div><SectionMark>OPPORTUNITY EXPLORER</SectionMark><h2>Follow your <em>curiosity.</em></h2></div><Action href="/passport/" kind="outline">Growth Passport</Action></div><PathPreview /></div></section>

    <section data-journey-chapter className="section community-section tone-butter">
      <div className="wrap community-home">
        <div><SectionMark>COMMUNITY &amp; CAMPUS</SectionMark><h2>Pull up <em>a chair.</em></h2><p>Join the official community or bring the conversation to your campus. Practise with friends in Table Mode and make a first plan for your own chapter.</p><Action href="/community/" kind="outline">Explore community</Action></div>
        <div className="community-links"><a href="/community/table/"><span>HOST A DISCUSSION</span><strong>Table Mode</strong><ArrowUpRight aria-hidden /></a><a href="/community/chapter/"><span>PROPOSE A CAMPUS CHAPTER</span><strong>Chapter Launch Studio</strong><ArrowUpRight aria-hidden /></a></div>
      </div>
    </section>
    <ScrollJourney />
  </div></>;
}
