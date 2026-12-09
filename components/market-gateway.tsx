"use client";

import { ArrowDown, ArrowRight, ArrowUpRight, Map, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { activity } from "../lib/local";
import { boothCost, marketDays, marketGoal, marketGoods, marketOpeningCash, marketPitches, marketStock,
  settleBooth, type MarketChoice, type MarketReceipt } from "../lib/district-market";
import { districtStops } from "../lib/district-stops";
import { DistrictCanvas } from "./district-canvas";

const defaultChoice: MarketChoice = { good: 0, price: 22, pitch: 0 };
const chapters = [
  {
    title: ["Take the", "mic."], summary: "Find your footing before you step on stage.",
    feature: "Speaking Arena", copy: "Get a prompt, set a timer and practise an extempore answer. Keep notes on what you want to sharpen next time.",
    primary: ["/experiences/speak/", "Start a speaking round"], secondary: ["/programmes/fluency/", "Explore Fluency sessions"],
  },
  {
    title: ["Take it", "outside."], summary: "Start with New Delhi. Learn in the field.",
    feature: "Delhi Immersion", copy: "Build a sample itinerary around your cohort, compare starting costs and take a plan back to your institution.",
    primary: ["/institutions/", "Build a cohort itinerary"], secondary: ["/immersion/", "Explore Delhi Immersion"],
  },
  {
    title: ["Pull up", "a chair."], summary: "Make the next conversation happen on your campus.",
    feature: "Campus Commons", copy: "Host a guided peer discussion or turn an idea for your campus into a chapter proposal.",
    primary: ["/community/table/", "Host a discussion"], secondary: ["/community/chapter/", "Plan a campus chapter"],
  },
] as const;

export function MarketGateway() {
  const district = useRef<HTMLElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  const restoreActionFocus = useRef(false);
  const [stop, setStop] = useState(0);
  const [overview, setOverview] = useState(false);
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

  useEffect(() => {
    if (!restoreActionFocus.current) return;
    restoreActionFocus.current = false;
    action.current?.focus({ preventScroll: true });
  }, [receipts, round]);

  function navigate(index: number, moveFocus = false) {
    setOverview(false);
    const id = districtStops[index].id;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const heading = document.getElementById(id + "-title");
    if (moveFocus) requestAnimationFrame(() => heading?.focus({ preventScroll: true }));
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
    if (location.hash !== "#" + id) history.pushState(null, "", "#" + id);
  }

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

  return <section ref={district} className="market-gateway" data-district-stop={stop} data-overview={overview || undefined} aria-label="InteractUp District">
    <div className="district-viewport">
      <DistrictCanvas district={district} display={{ good: choice.good, round, sold: settled?.sold ?? null }}
        overview={overview} onStopChange={setStop} onSelect={navigate} />
      {overview && <div className="district-overview wrap" id="district-overview">
        <div className="district-overview-heading"><p className="district-kicker">InteractUp District</p><h2>Pick a <em>stop.</em></h2>
          <p>Choose a stop to explore its experience.</p></div>
      </div>}
      <div className="district-dock wrap">
        <nav aria-label="District stops" className="district-nav">
          {districtStops.map((item, index) => <a key={item.id} href={"#" + item.id}
            aria-current={stop === index && !overview ? "location" : undefined}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              navigate(index, true);
            }}><span aria-hidden="true">0{index + 1}</span>{item.label}</a>)}
        </nav>
        <button type="button" className="district-map-toggle" aria-pressed={overview} onClick={() => setOverview(!overview)}>
          {overview ? <X size={17} aria-hidden /> : <Map size={17} aria-hidden />} <span>{overview ? "Close map" : "District map"}</span>
        </button>
        <a className="district-exit" href="#intro">Explore InteractUp <ArrowDown size={16} aria-hidden /></a>
      </div>
    </div>
    <div className="district-chapters" inert={overview}>
      <section className="district-chapter" id={districtStops[0].id} aria-labelledby="district-market-title">
        <div className="wrap district-chapter-grid">
          <div className="district-heading">
            <p className="district-kicker">New Delhi · Janpath Market</p>
            <h1 id="district-market-title" tabIndex={-1}>Run the <em>market.</em></h1>
            <p className="district-lead">Three crowds. One stall. Can you turn 360 credits into 450?</p>
          </div>
          <div className="market-ticket-ui district-panel">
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
                  <p>Setup −{settled.spend} cr · Clearance +{settled.returned} cr</p></div>
                : <p>{crowd.hint}</p>}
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
              <button ref={action} type="button" className="district-action" disabled={cost > cash} onClick={(event) => sell(event.detail === 0)}>Open stall <span>{cost} cr setup <ArrowRight size={18} aria-hidden /></span></button>
              {cost > cash && <p className="market-round-detail">Choose cheaper stock or promotion to fit your balance.</p>}
            </>}
            <a className="district-secondary" href="/experiences/market/">Open the full simulator <ArrowUpRight size={15} aria-hidden /></a>
          </div>
        </div>
      </section>
      {chapters.map((chapter, index) => {
        const target = districtStops[index + 1];
        return <section key={target.id} className="district-chapter" id={target.id} aria-labelledby={target.id + "-title"}>
          <div className="wrap district-chapter-grid">
            <div className="district-heading">
              <p className="district-kicker">{target.name}</p>
              <h2 id={target.id + "-title"} tabIndex={-1}>{chapter.title[0]} <em>{chapter.title[1]}</em></h2>
              <p className="district-lead">{chapter.summary}</p>
            </div>
            <div className="district-panel district-feature">
              <h3>{chapter.feature}</h3><p>{chapter.copy}</p>
              <a className="district-action" href={chapter.primary[0]}>{chapter.primary[1]} <ArrowRight size={19} aria-hidden /></a>
              <a className="district-secondary" href={chapter.secondary[0]}>{chapter.secondary[1]} <ArrowUpRight size={15} aria-hidden /></a>
            </div>
          </div>
        </section>;
      })}
    </div>
  </section>;
}
