import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { demand, discover, negotiate, newMarket, purchase, selectProduct, startCredits, trade, unitCost } from "../lib/market.ts";
import { delivery, fillers } from "../lib/speech-metrics.ts";
import { estimate, immersionTerms } from "../data/official.ts";
import { buildItinerary, modules } from "../lib/institution.ts";
import { nextParticipant, participantNames } from "../lib/table.ts";
import { wrapText } from "../lib/exports.ts";
import { boothCost, marketGoal, marketOpeningCash, settleBooth } from "../lib/district-market.ts";

test("district trades reconcile stock, promotion, revenue and clearance", () => {
  assert.equal(boothCost(2, 1), 212);
  assert.equal(settleBooth(0, 110, { good: 0, price: 22, pitch: 0 }), null);
  assert.equal(settleBooth(0, 360, { good: 0, price: 66, pitch: 0 }), null);
  const missed = settleBooth(0, marketOpeningCash, { good: 2, price: 65, pitch: 0 })!;
  assert.deepEqual([missed.sold, missed.revenue, missed.returned, missed.cash], [0, 0, 96, 256]);
  const sameOffer = [0, 1, 2].reduce((cash, day) => settleBooth(day, cash, { good: 0, price: 22, pitch: 0 })!.cash, marketOpeningCash);
  assert.ok(sameOffer < marketGoal);
  const matchedOffers = [23, 38, 50].reduce((cash, price, day) =>
    settleBooth(day, cash, { good: day, price, pitch: 1 })!.cash, marketOpeningCash);
  assert.equal(matchedOffers, 748);
});

test("institution estimates use the published rate and bound the configuration", () => {
  assert.deepEqual(estimate(20, 2), { perStudent: 6000, total: 120000 });
  assert.deepEqual(estimate(42, 7), { perStudent: 21000, total: 882000 });
  for (const [cohort, days] of [[19, 2], [22.5, 2], [30, 8], [20, 1], [1e15, 7], [NaN, 2]]) assert.equal(estimate(cohort, days), null);
  assert.equal(immersionTerms.rate, 3000);
});

test("itinerary covers requested days and reflects selected modules", () => {
  const selected = modules.map(([title]) => title);
  const itinerary = buildItinerary(2, selected, "Peer facilitation");
  assert.equal(itinerary.length, 2);
  assert.ok(itinerary.every((day) => day.goal.includes("Peer facilitation")));
  assert.ok(itinerary.some((day) => day.midday.includes("Business Pitch")));
  assert.ok(itinerary.some((day) => day.midday.includes("Technical sprint")));
  assert.equal(buildItinerary(7, [], "").length, 7);
});

test("market reconciliation after purchases, discounts and sales", () => {
  const start = newMarket();
  const negotiated = negotiate(start);
  assert.equal(unitCost(negotiated), 12);
  assert.equal(negotiate(negotiated), negotiated);
  const marked = discover(negotiated);
  const stocked = purchase(marked, 10);
  assert.equal(stocked.cash, 228);
  const cheap = trade(stocked, 17);
  const expensive = trade(stocked, 55);
  assert.ok(demand(stocked, 17) > demand(stocked, 55));
  assert.deepEqual(cheap.stock, [5, 0, 0]);
  assert.equal(cheap.revenue, 85);
  assert.equal(cheap.basis[0], 60);
  assert.equal(expensive.revenue, 0);
  assert.equal(cheap.cash, startCredits + cheap.revenue - cheap.expenses);
  assert.equal(cheap.ledger.reduce((sum, item) => sum + item.amount, startCredits), cheap.cash);
});

test("market engine guards invalid decisions and keeps nonnegative inventory", () => {
  for (const startProduct of [0, 1, 2]) {
    let state = selectProduct(newMarket(), startProduct);
    for (const quantity of [-1, 1.5, 300, NaN]) assert.equal(purchase(state, quantity), state);
    for (const price of [0, 101, 3.2, Infinity]) assert.equal(trade(state, price), state);
    for (const price of [25, 29, 34]) {
      state = trade(purchase(state, 4), price);
      assert.ok(state.cash >= 0 && state.stock.every((n) => n >= 0));
      assert.equal(state.cash, startCredits + state.revenue - state.expenses);
    }
    assert.equal(state.history.length, 3);
    assert.equal(trade(state, 12), state);
  }
});

test("speaking metrics preserve unavailable signals and count measured intervals", () => {
  assert.deepEqual(delivery([], 30, ""), { seconds: null, pace: null, pauses: null, filler: null });
  assert.deepEqual(delivery([0, 0, 0], 3, ""), { seconds: 0, pace: null, pauses: 0, filler: null });
  const result = delivery([.05, ...Array(9).fill(0), .041], 10, "Um I think you know yes");
  assert.equal(result.pauses, 1);
  assert.equal(result.pace, 36);
  assert.deepEqual(fillers("Um, um. You know? Family."), [["um", 2], ["you know", 1]]);
});

test("Table Mode deduplicates aliases and wraps the last participant to the first", () => {
  assert.deepEqual(participantNames(" Asha, Samir\nAsha, , John"), ["Asha", "Samir", "John"]);
  assert.equal(nextParticipant(2, 3), 0);
  assert.equal(nextParticipant(0, 3), 1);
  assert.equal(nextParticipant(0, 0), 0);
});

test("canvas text uses the available width and preserves blank lines", () => {
  const canvas = { measureText: (text: string) => ({ width: text.length }) } as CanvasRenderingContext2D;
  assert.deepEqual(wrapText(canvas, "A B\n\nLongword", 3), ["A B", "", "Lon", "gwo", "rd"]);
});

test("the service worker preserves live responses through cache failures", async () => {
  const worker = await readFile(new URL("../public/sw.js", import.meta.url), "utf8");
  let fetchHandler: ((event: { request: Pick<Request, "method" | "url" | "mode" | "destination" | "headers">; respondWith: (response: Promise<Response>) => void }) => void) | undefined;
  let cacheUnavailable = false;
  runInNewContext(worker, {
    self: {
      INTERACTUP_OFFLINE: { version: "qa", urls: [] },
      location: new URL("https://example.com"),
      addEventListener: (name: string, callback: typeof fetchHandler) => { if (name === "fetch") fetchHandler = callback; },
    },
    importScripts() {},
    URL,
    Response,
    fetch: async () => new Response("live"),
    caches: {
      open: async () => {
        if (cacheUnavailable) throw new Error("Cache unavailable");
        return { match: async () => undefined, put: async () => { throw new Error("Cache full"); } };
      },
    },
  });
  assert.ok(fetchHandler);
  for (const path of ["/programmes/", "/_next/static/example.js"]) {
    const event = { request: { method: "GET", url: "https://example.com" + path, mode: "navigate" as const, destination: "" as const, headers: new Headers() } };
    for (const state of [false, true]) {
      cacheUnavailable = state;
      const response = await new Promise<Response>((resolve) => fetchHandler!({ ...event, respondWith: resolve }));
      assert.equal(await response.text(), "live");
    }
  }
  fetchHandler({
    request: new Request("https://example.com/media/clip.mp4", { headers: { range: "bytes=0-1023" } }),
    respondWith: () => assert.fail("Partial media responses should bypass the cache"),
  });
});
