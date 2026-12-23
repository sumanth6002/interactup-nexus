"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { activity } from "../lib/local";
import { boothCost, marketDays, marketGoal, marketGoods, marketOpeningCash, marketPitches, marketStock,
  settleBooth, stallDemand, type MarketChoice, type MarketReceipt } from "../lib/district-market";
import { districtIndex, districtStops } from "../lib/district-stops";
import { useActiveStop, useDistrictDisplay } from "./district-site";
import { roomInteractions } from "./district-interactions";
import { storyHref } from "../data/stories";

const defaultChoice: MarketChoice = { good: 0, price: 22, pitch: 0 };
const chapters = {
  arena: {
    title: ["Take the", "mic."], summary: "Practise thinking and speaking under time pressure.",
    feature: "Speaking practice",
    primary: null, secondary: [storyHref("intense-speaking-battle"), "See the Speaking Battle"],
  },
  immersion: {
    title: ["Take it", "outside."], summary: "Follow the Delhi route from briefing to fieldwork.",
    feature: "Explore the route",
    primary: null, secondary: ["/immersion/", "Explore Delhi Immersion"],
  },
  campus: {
    title: ["Pull up", "a chair."], summary: "Try the kind of conversation a campus club can host.",
    feature: "A peer discussion",
    primary: ["/community/table/", "Host a discussion"], secondary: ["/colleges/", "Start a campus chapter"],
  },
  workshop: {
    title: ["Put ideas", "to work."], summary: "Turn an open brief into something you can make or pitch.",
    feature: "Try a brief",
    primary: ["/experiences/", "Open the Experience Lab"], secondary: [storyHref("consulting-pitch-extempore"), "See a real pitch session"],
  },
  library: {
    title: ["Programme", "Library"], summary: "",
    feature: "Programme Library",
    primary: null, secondary: ["/programmes/", "Browse all programmes"],
  },
  welcome: {
    title: ["Make your", "move."], summary: "Choose the InteractUp path that fits your plans.",
    feature: "Choose your path",
    primary: null, secondary: ["/join/", "Join or contact InteractUp"], extra: ["/passport/", "Open Growth Passport"],
  },
} as const;

function StationHeading({ id, title, summary, kicker }: {
  id: string; title: readonly [string, string]; summary?: string; kicker?: string;
}) {
  return <div className="district-heading">
    {kicker && <p className="district-kicker">{kicker}</p>}
    <h2 id={id} tabIndex={-1}>{title[0]} <em>{title[1]}</em></h2>
    {summary && <p className="district-lead">{summary}</p>}
  </div>;
}

export function MarketGateway() {
  const action = useRef<HTMLButtonElement>(null);
  const restoreActionFocus = useRef(false);
  const setDisplay = useDistrictDisplay();
  const active = useActiveStop();
  const [choice, setChoice] = useState(defaultChoice);
  const [receipts, setReceipts] = useState<MarketReceipt[]>([]);
  const [round, setRound] = useState(0);
  const priceId = useId();
  const last = receipts.at(-1);
  const cash = last?.cash ?? marketOpeningCash;
  const settled = last?.day === round ? last : undefined;
  const finished = round === marketDays.length;
  const crowd = marketDays[round];
  const cost = boothCost(choice.good, choice.pitch);
  const { good } = choice;
  const sold = settled?.sold ?? null;
  const demand = stallDemand(round, choice);
  const visitors = demand?.visitors ?? 0;
  const buyers = demand?.buyers ?? 0;
  const interest = buyers === 0 ? "Shoppers walk past" : buyers < 4 ? "A few stop to look" : buyers < marketStock
    ? "Shoppers are weighing the price" : "Shoppers gather at your counter";

  useEffect(() => setDisplay({ good, round, sold, traffic: { visitors, buyers } }), [good, round, sold, visitors, buyers, setDisplay]);

  useEffect(() => {
    if (!restoreActionFocus.current) return;
    restoreActionFocus.current = false;
    action.current?.focus({ preventScroll: true });
  }, [receipts, round]);

  function sell(keyboard: boolean) {
    if (settled || finished) return;
    const next = settleBooth(round, cash, choice);
    if (!next) return;
    restoreActionFocus.current = keyboard;
    setReceipts([...receipts, next]);
  }

  function advance(keyboard: boolean) {
    if (!settled) return;
    restoreActionFocus.current = keyboard;
    if (round === marketDays.length - 1) {
      const summary = "Closed with " + cash + " fictional credits. " + (cash >= marketGoal ? "Beat the target." : "Target: " + marketGoal + " credits.");
      activity("Market", "Janpath Market Challenge", summary, receipts.map((receipt) =>
        marketDays[receipt.day].crowd + " · " + receipt.sold + "/" + marketStock + " " + marketGoods[receipt.good].label.toLowerCase() +
        " sold at " + receipt.price + " cr · " + receipt.cash + " cr balance").join("\n"));
    }
    setRound(round + 1);
  }

  function replay(keyboard: boolean) {
    restoreActionFocus.current = keyboard;
    setReceipts([]);
    setRound(0);
    setChoice(defaultChoice);
  }

  const marketChapter =
      <section key="district-market" className="district-chapter" id="district-market" aria-labelledby="district-market-title"
        data-current={active === districtIndex.market || undefined}>
        <div className="wrap district-chapter-grid">
          <StationHeading id="district-market-title" kicker="New Delhi · Janpath Market" title={["Run the", "market."]}
            summary="Learn how pricing changes demand. Start with 360 fictional credits and aim for 450." />
          <div className="district-panel-dock">
            <div className="market-ticket-ui district-panel" inert={active !== districtIndex.market}>
              <div className="market-ticket-top">
                <span>Stall ledger <span className="market-fiction">· Fictional credits</span></span>
                <span>{finished ? "Market closed" : "Round " + (round + 1) + " / " + marketDays.length}</span>
              </div>
              <div className="market-round">
                <div><span className="market-round-time">{finished ? "End of day" : crowd.time}</span><h2>{finished ? "Cash out" : crowd.crowd}</h2></div>
                <div className="market-cash"><span>Balance</span><strong data-market-cash>{cash} <small>cr</small></strong></div>
              </div>
              <div className="market-live" role="status" aria-atomic="true">
                {finished ? <p><strong>{cash >= marketGoal ? "Target reached." : (marketGoal - cash) + " cr short of your target."}</strong> Run saved to Growth Passport.</p>
                  : settled ? <div className="market-receipt"><p><strong>{settled.sold} of {marketStock} sold.</strong> Sales brought in {settled.revenue} cr.</p>
                    <p>{settled.visitors - settled.sold} left without buying.</p>
                    <p>Setup −{settled.spend} cr · Clearance +{settled.returned} cr</p></div>
                  : <><p>{crowd.hint}</p><p className="market-traffic" data-demand={buyers === 0 ? "quiet" : buyers < marketStock ? "browsing" : "busy"}>{interest}</p></>}
              </div>
              {finished ? <>
                <ol className="market-breakdown">{receipts.map((receipt) => <li key={receipt.day}><span>{marketDays[receipt.day].crowd}</span><strong>{receipt.sold}/{marketStock} sold</strong></li>)}</ol>
                <button ref={action} type="button" className="district-action" onClick={(event) => replay(event.detail === 0)}>Play again <ArrowRight size={19} aria-hidden /></button>
                <a className="district-secondary" href="/passport/">View Growth Passport <ArrowUpRight size={15} aria-hidden /></a>
              </> : settled ? <>
                <p className="market-round-detail">{round < marketDays.length - 1 ? "Next crowd: " + marketDays[round + 1].crowd : "See how your three decisions added up."}</p>
                <button ref={action} type="button" className="district-action" onClick={(event) => advance(event.detail === 0)}>{round < marketDays.length - 1 ? "Next round" : "Close the market"} <ArrowRight size={19} aria-hidden /></button>
              </> : <>
                <fieldset className="market-option"><legend>Stock {marketStock} items</legend><div>
                  {marketGoods.map((good, i) => <button type="button" key={good.label} aria-pressed={choice.good === i}
                    onClick={() => setChoice({ ...choice, good: i })}>{good.label}</button>)}
                </div></fieldset>
                <fieldset className="market-option"><legend>Draw a crowd</legend><div>
                  {marketPitches.map((pitch, i) => <button type="button" key={pitch.name} aria-pressed={choice.pitch === i}
                    onClick={() => setChoice({ ...choice, pitch: i })}>{pitch.name}<small>{pitch.fee > 0 ? "+" + pitch.fee + " cr" : "Free"}</small></button>)}
                </div></fieldset>
                <div className="market-price"><label htmlFor={priceId}>Price per item</label><output htmlFor={priceId}>{choice.price} cr</output>
                  <input id={priceId} type="range" min={12} max={65} value={choice.price}
                    onChange={(event) => setChoice({ ...choice, price: Number(event.target.value) })} /></div>
                <button ref={action} type="button" className="district-action" data-world-control={districtIndex.market} data-world-label="Open stall"
                  disabled={cost > cash} onClick={(event) => sell(event.detail === 0)}>Open stall <span>{cost} cr setup <ArrowRight size={18} aria-hidden /></span></button>
                {cost > cash && <p className="market-round-detail">Choose cheaper stock or promotion to fit your balance.</p>}
              </>}
              <a className="district-secondary" href="/experiences/market/">Open the full simulator <ArrowUpRight size={15} aria-hidden /></a>
            </div>
          </div>
        </div>
      </section>;

  return <div className="market-gateway district-chapters" aria-label="InteractUp District">
      <section className="district-introduction" aria-labelledby="district-intro-title">
        <div className="wrap district-intro">
          <div className="district-intro-copy">
            <h1 id="district-intro-title" tabIndex={-1}>Interact<span>Up</span></h1>
            <p className="district-intro-tagline">Experience your potential.</p>
            <p className="district-lead">A community connecting students, professionals and founders through leadership, speaking, entrepreneurship and real-world experiences.</p>
            <div className="district-intro-links">
              <a className="district-intro-explore" href="#district-library" onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                const library = document.getElementById("district-library");
                if (!library) return;
                event.preventDefault();
                if (location.hash !== "#district-library") history.pushState(null, "", "#district-library");
                const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
                library.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
                library.querySelector("h2")?.focus({ preventScroll: true });
              }}>Explore the District <ArrowRight size={16} aria-hidden /></a>
              <a href="/colleges/">For Colleges <ArrowUpRight size={14} aria-hidden /></a>
              <a href="/partners/">For Brands <ArrowUpRight size={14} aria-hidden /></a>
            </div>
          </div>
        </div>
      </section>
      {districtStops.map((target, index) => {
        if (target.key === "market") return marketChapter;
        const chapter = chapters[target.key];
        const Interaction = roomInteractions[target.key];
        return <section key={target.id} className="district-chapter" id={target.id} aria-labelledby={target.id + "-title"} data-current={active === index || undefined}>
          <div className="wrap district-chapter-grid">
            <StationHeading id={target.id + "-title"} title={chapter.title} summary={chapter.summary} />
            <div className="district-panel-dock">
              <div className="district-panel district-feature" inert={active !== index}>
                {index !== districtIndex.library && <h3>{chapter.feature}</h3>}
                <Interaction />
                {chapter.primary && <a className="district-secondary" href={chapter.primary[0]}>{chapter.primary[1]} <ArrowRight size={16} aria-hidden /></a>}
                <a className="district-secondary" href={chapter.secondary[0]}>{chapter.secondary[1]} <ArrowUpRight size={15} aria-hidden /></a>
                {"extra" in chapter && <a className="district-secondary" href={chapter.extra[0]}>{chapter.extra[1]} <ArrowUpRight size={15} aria-hidden /></a>}
              </div>
            </div>
          </div>
        </section>;
      })}
  </div>;
}
