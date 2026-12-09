"use client";

import Image from "next/image";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { useId, useState, type PointerEvent } from "react";
import { activity } from "../lib/local";
import { demand, newMarket, products, purchase, segments, startCredits, trade, type Market } from "../lib/market";

const counterSize = 8;
const notebook = products[0];
const openingPrice = 22;

function stockCounter(game: Market) {
  const quantity = Math.min(counterSize - game.stock[0], Math.floor(game.cash / notebook.cost));
  return purchase(game, quantity);
}

function moveCamera(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const stage = event.currentTarget;
  const bounds = stage.getBoundingClientRect();
  stage.style.setProperty("--market-x", ((event.clientX - bounds.left) / bounds.width * 2 - 1).toFixed(2));
  stage.style.setProperty("--market-y", ((event.clientY - bounds.top) / bounds.height * 2 - 1).toFixed(2));
}

function MarketStage({ stock, round }: { stock: number; round: number }) {
  return <div className="market-stage" data-artwork="market" data-round={round} aria-hidden="true"
    onPointerMove={moveCamera} onPointerLeave={(event) => {
      event.currentTarget.style.removeProperty("--market-x");
      event.currentTarget.style.removeProperty("--market-y");
    }}>
    <div className="market-backdrop">
      <Image src="/media/janpath-diorama.webp" alt="" fill sizes="(max-width: 720px) 94vw, 52vw" loading="eager" fetchPriority="high" />
    </div>
    <div className="market-stage-shade" />
    <div className="market-stage-world">
      <div className="market-stall">
        <div className="stall-shadow" />
        <div className="stall-post stall-post--left" /><div className="stall-post stall-post--right" />
        <div className="stall-awning" /><div className="stall-valance" />
        <div className="stall-lamps"><span /><span /><span /></div>
        <div className="stall-counter" /><div className="stall-front" />
        <div className="stall-inventory">
          {Array.from({ length: counterSize }, (_, index) => <span key={index} data-stocked={index < stock ? "" : undefined} />)}
        </div>
      </div>
    </div>
    <div className="market-stage-label"><span className="market-light" /> Janpath Market <span>New Delhi</span></div>
  </div>;
}

export function MarketGateway() {
  const [game, setGame] = useState(() => stockCounter(newMarket()));
  const [price, setPrice] = useState(openingPrice);
  const [lastSale, setLastSale] = useState<{ sold: number; revenue: number } | null>(null);
  const priceId = useId();
  const done = game.round === segments.length;
  const round = lastSale ? game.round - 1 : game.round;
  const soldEstimate = done ? 0 : Math.min(game.stock[0], demand(game, price));
  const net = game.cash - startCredits;
  const offers = soldEstimate === 1 ? "notebook" : "notebooks";

  function sell() {
    const next = trade(game, price);
    if (next === game) return;
    const sold = game.stock[0] - next.stock[0];
    setGame(next);
    setLastSale({ sold, revenue: sold * price });
    if (next.round === segments.length) {
      activity("Market", "Janpath Market Challenge", `Ending cash ${next.cash} credits. Net cash result ${next.cash - startCredits}.`,
        [`Starting credits: ${startCredits}`, `Ending credits: ${next.cash}`, ...next.history].join("\n"));
    }
  }

  function continueGame() {
    setLastSale(null);
    if (done) setPrice(openingPrice);
    setGame(stockCounter(done ? newMarket() : game));
  }

  return <section className="market-gateway" aria-labelledby="market-gateway-title">
    <div className="wrap market-gateway-grid">
      <div className="market-gateway-copy">
        <p className="market-eyebrow"><span /> Delhi Market Challenge</p>
        <h1 id="market-gateway-title">Run the <em>market.</em></h1>
        <p className="market-gateway-lead">Set your price, meet three kinds of buyers and see how much cash you can take home.</p>
        <MarketStage stock={game.stock[0]} round={round} />
      </div>
      <section className="market-ticket-ui" aria-label="Play the Delhi Market Challenge">
        <div className="market-ticket-top"><span>Counter ledger</span><span>Fictional credits</span></div>
        <div className="market-round">
          <div>
            <p className="market-mono">{done ? "Market closed" : `Round ${round + 1} of ${segments.length}`}</p>
            <h2>{done ? "Cash out" : segments[round]}</h2>
          </div>
          <div className="market-round-markers" aria-hidden="true">
            {segments.map((segment, index) => <span key={segment} data-filled={index <= round ? "" : undefined} />)}
          </div>
        </div>
        <dl className="market-figures">
          <div><dt>Cash</dt><dd data-market-cash="">{game.cash}<span> cr</span></dd></div>
          <div><dt>Notebooks</dt><dd>{game.stock[0]}</dd></div>
        </dl>
        <div className="market-price">
          <div className="market-price-label">
            <label htmlFor={priceId}>Price per notebook</label>
            <strong>{price}<span> cr</span></strong>
          </div>
          <input id={priceId} type="range" min={10} max={56} value={price} disabled={Boolean(lastSale)}
            aria-valuetext={`${price} credits`} onChange={(event) => setPrice(Number(event.target.value))} />
          <div className="market-price-scale"><span>10 cr</span><span>56 cr</span></div>
        </div>
        <div className="market-quote" role="status" aria-live="polite" aria-atomic="true">
          {done ? <p><strong>{net >= 0 ? "+" : "−"}{Math.abs(net)} cr net cash.</strong> Your run is saved to Growth Passport.</p>
            : lastSale ? <p><strong>{lastSale.sold} sold.</strong> You took in {lastSale.revenue} credits.</p>
              : <p><strong>{soldEstimate} {offers} likely to sell.</strong> Stock costs {notebook.cost} cr each.</p>}
        </div>
        {lastSale
          ? <button type="button" className="market-submit" onClick={continueGame}>{done ? "Play again" : "Next round"}<ArrowRight size={18} aria-hidden /></button>
          : <button type="button" className="market-submit" onClick={sell}>Sell at {price} cr<ArrowRight size={18} aria-hidden /></button>}
        <a className="market-full" href="/experiences/market/">Open full Market Challenge <ArrowUpRight size={15} aria-hidden /></a>
      </section>
      <a className="market-explore" href="#intro">Explore InteractUp <ArrowDown size={17} aria-hidden /></a>
    </div>
  </section>;
}
