"use client";

import { districtIndex } from "../lib/district-stops";
import { useEffect, useState } from "react";
import { CashChart } from "./cash-chart";
import { Action, Field, Note, Stat } from "./primitives";
import { activity } from "../lib/local";
import { demand, discover, negotiate, newMarket, products, purchase, segments, selectProduct, startCredits, trade, unitCost } from "../lib/market";
import { useDistrictDisplay } from "./district-site";

export function Market() {
  const [game, setGame] = useState(newMarket);
  const [quantity, setQuantity] = useState("8");
  const [price, setPrice] = useState("28");
  const [status, setStatus] = useState("");
  const [sold, setSold] = useState<number | null>(null);
  const setDisplay = useDistrictDisplay();
  const done = game.round === segments.length;
  const product = products[game.product];
  const validPrice = Number.isInteger(+price) && +price >= 1 && +price <= 100;
  const validQuantity = Number.isInteger(+quantity) && +quantity >= 1 && +quantity <= 30 && +quantity * unitCost(game) <= game.cash;
  const currentStock = game.stock[game.product];
  const buyers = !done && validPrice ? Math.min(currentStock, demand(game, +price)) : 0;
  useEffect(() => {
    setDisplay({ good: game.product, round: game.round, sold, stock: currentStock + (sold ?? 0),
      traffic: { visitors: done && sold === null ? 0 : 8, buyers: sold ?? buyers } });
  }, [game.product, game.round, currentStock, sold, done, buyers, setDisplay]);
  function sell() {
    const next = trade(game, +price);
    if (next === game) return;
    setSold(game.stock[game.product] - next.stock[game.product]);
    setGame(next);
    const last = next.history.at(-1) ?? "";
    setStatus(last);
    if (next.round === segments.length) activity("Market", "Delhi Market Challenge", `Ending balance ${next.cash} credits. ${next.cash - startCredits} net cash result.`,
      [`Starting credits: ${startCredits}`, `Ending credits: ${next.cash}`, `Revenue: ${next.revenue}`, `Expenses: ${next.expenses}`, ...next.history, ...next.ledger.map((item) => `${item.label}: ${item.amount}`)].join("\n"));
  }
  return <div className="wrap content tool-layout">
    <section className="panel stack">
      <div className="mono">{done ? "TRADING CLOSED" : `ROUND ${game.round + 1} OF ${segments.length}`}</div>
      <h2>{done ? "Market results" : segments[game.round]}</h2>
      {!done && <>
        <Field label="Product"><select value={game.product} onChange={(e) => { setGame(selectProduct(game, +e.target.value)); setStatus(""); setSold(null); }}>{products.map((p, i) => <option key={p.name} value={i}>{p.name}</option>)}</select></Field>
        <svg className="trade-svg" key={product.name} viewBox="0 0 220 130" role="img" aria-label={"Editorial illustration of " + product.name}>
          <circle cx="115" cy="65" r="59" fill="#ffdd85" />
          {game.product === 0 && <g fill="currentColor" transform="rotate(-12 110 65)"><rect x="62" y="10" width="92" height="109" rx="5" /><path d="M77 26v77m13-62h49m-49 13h44m-44 13h21" stroke="#c6e8fa" strokeWidth="3"/></g>}
          {game.product === 1 && <g fill="currentColor"><path d="M78 53h74l-13 54H91Z"/><ellipse cx="115" cy="53" rx="37" ry="9"/><ellipse cx="115" cy="52" rx="30" ry="5" fill="#b87b4f"/><path d="M102 37c-8-8 8-11 0-19m15 18c-8-8 8-11 0-19m15 20c-8-8 8-11 0-19" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></g>}
          {game.product === 2 && <g fill="currentColor"><path d="M64 51h100l-8 65H72z"/><path d="M93 54v-15a21 21 0 0 1 42 0v15" fill="none" stroke="currentColor" strokeWidth="6"/><path d="m114 62 19 21-19 21-19-21z" fill="#c6e8fa"/></g>}
        </svg>
        <Note>Supplier price: {unitCost(game)} credits each. You can buy several products, then offer one per round.</Note>
        <div className="actions"><button className="action action--outline" onClick={() => setGame(discover(game))} disabled={game.researched || game.cash < 8}>Interview customers (8 credits)</button><button className="action action--outline" onClick={() => setGame(negotiate(game))} disabled={game.negotiated || game.cash < 4}>Negotiate (4 credits)</button></div>
        {game.researched && <p className="result-message">Interviews suggest about {product.appeal[game.round]} credits is near the upper edge of the segment’s usual price range. Lower prices draw more buyers.</p>}
        <form className="stack" onSubmit={(e) => { e.preventDefault(); if (validQuantity) { setGame(purchase(game, +quantity)); setSold(null); setStatus(`Bought ${quantity} units of ${product.name}.`); } }}>
          <Field label="Quantity to buy"><input type="number" min={1} max={30} step={1} value={quantity} onChange={(e) => setQuantity(e.target.value)} required /></Field>
          <button className="action action--outline" disabled={!validQuantity}>Buy stock{validQuantity ? ` · ${+quantity * unitCost(game)} credits` : ""}</button>
        </form>
        <form className="stack" onSubmit={(e) => { e.preventDefault(); if (validPrice) sell(); }}>
          <Field label="Selling price (credits)"><input type="number" min={1} max={100} step={1} value={price} onChange={(e) => { setPrice(e.target.value); setSold(null); }} required /></Field>
          <button className="action action--primary" data-world-control={districtIndex.market} disabled={!validPrice}>Run trading round</button>
        </form>
      </>}
      {done && <><p>Cash result is revenue less all spending, including unsold inventory. Your leftover stock had a purchase cost of {Math.round(game.basis.reduce((sum, n) => sum + n, 0))} credits. High margins help only when enough customers buy.</p><p>Your results are saved in Growth Passport.</p><button className="action action--primary" onClick={() => { setGame(newMarket()); setSold(null); setStatus(""); }}>Replay market</button><Action href="/immersion/" kind="outline">Explore the real immersion</Action></>}
      <p role="status">{status}</p>
    </section>
    <section className="panel stack credits-board">
      <div className="mono">MARKET ACCOUNTS · FICTIONAL CREDITS</div>
      <div className="two"><Stat label="Starting credits" value={startCredits} /><Stat label="Cash balance" value={game.cash} /><Stat label="Total revenue" value={game.revenue} /><Stat label="Total costs" value={game.expenses} /><Stat label="Net cash profit or loss" value={game.cash - startCredits} /><Stat label="Units in inventory" value={game.stock.reduce((sum, n) => sum + n, 0)} /></div>
      <CashChart ledger={game.ledger} />
      <h3>Inventory</h3><ul>{products.map((item, i) => <li key={item.name}>{item.name} · {game.stock[i]}</li>)}</ul>
      <h3>Ledger</h3>{game.ledger.length ? <table className="market-ledger"><thead><tr><th scope="col">Activity</th><th scope="col">Credits</th></tr></thead><tbody>{game.ledger.map((row, i) => <tr key={i} className={i === game.ledger.length - 1 ? "market-ticket" : undefined}><td>{row.label}</td><td>{row.amount > 0 ? "+" : ""}{row.amount}</td></tr>)}</tbody></table> : <Note>Purchases and sales will appear here.</Note>}
      {!!game.history.length && <><h3>Decisions</h3><ol>{game.history.map((row) => <li key={row}>{row}</li>)}</ol></>}
    </section>
  </div>;
}
