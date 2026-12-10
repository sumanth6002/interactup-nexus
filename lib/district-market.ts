import { products, startCredits } from "./market.ts";

export const marketGoods = [
  { label: "Notebooks", ...products[0] },
  { label: "Chai", ...products[1] },
  { label: "Printed totes", ...products[2] },
] as const;

export const marketDays = [
  { time: "11:00", crowd: "Students", hint: "They look for useful finds and compare prices.", favorite: 0 },
  { time: "17:30", crowd: "Commuters", hint: "They want something quick to grab on the way home.", favorite: 1 },
  { time: "20:00", crowd: "Design shoppers", hint: "They’ll pay more for something with a story.", favorite: 2 },
] as const;

export const marketPitches = [
  { name: "Walk-ups", fee: 0, reach: 0, value: 0 },
  { name: "Street sign", fee: 12, reach: 4, value: 0 },
  { name: "Live demo", fee: 20, reach: 1, value: 8 },
] as const;

const stock = 8;
export const marketStock = stock;
export const marketOpeningCash = startCredits;
export const marketGoal = startCredits + 90;

export type MarketChoice = { good: number; price: number; pitch: number };
export type StallDemand = { visitors: number; buyers: number };
export type MarketReceipt = MarketChoice & { day: number; visitors: number; sold: number; revenue: number; returned: number; spend: number; cash: number };

export function boothCost(good: number, pitch: number) {
  return marketGoods[good].cost * stock + marketPitches[pitch].fee;
}

export function stallDemand(day: number, choice: MarketChoice): StallDemand | null {
  const good = marketGoods[choice.good];
  const pitch = marketPitches[choice.pitch];
  const crowd = marketDays[day];
  if (!good || !pitch || !crowd || !Number.isInteger(choice.price) || choice.price < 12 || choice.price > 65) return null;
  const ceiling = good.appeal[day] + pitch.value;
  const visitors = (choice.good === crowd.favorite ? 10 : 5) + pitch.reach;
  const buyers = Math.max(0, Math.floor(visitors - Math.max(0, choice.price - ceiling + 7) * .63));
  return { visitors, buyers };
}

export function settleBooth(day: number, cash: number, choice: MarketChoice): MarketReceipt | null {
  const demand = stallDemand(day, choice);
  if (!demand) return null;
  const spend = boothCost(choice.good, choice.pitch);
  if (cash < spend) return null;
  const sold = Math.min(stock, demand.buyers);
  const revenue = sold * choice.price;
  const returned = (stock - sold) * Math.floor(marketGoods[choice.good].cost * .5);
  return { ...choice, day, visitors: demand.visitors, sold, revenue, returned, spend, cash: cash - spend + revenue + returned };
}
