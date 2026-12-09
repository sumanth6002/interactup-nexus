export const products = [
  { name: "Grid notebooks", cost: 14, appeal: [24, 34, 31], discount: 2 },
  { name: "Chai concentrate", cost: 19, appeal: [36, 42, 37], discount: 3 },
  { name: "Block-print totes", cost: 25, appeal: [33, 47, 58], discount: 4 },
] as const;
export const segments = ["Students", "Office commuters", "Design shoppers"] as const;
export const startCredits = 360;
export type Trade = { label: string; amount: number };
export type Market = {
  cash: number; revenue: number; expenses: number; round: number; product: number;
  stock: number[]; basis: number[]; negotiated: boolean; researched: boolean;
  ledger: Trade[]; history: string[];
};
export const newMarket = (): Market => ({
  cash: startCredits, revenue: 0, expenses: 0, round: 0, product: 0, stock: [0, 0, 0], basis: [0, 0, 0],
  researched: false, negotiated: false, ledger: [], history: [],
});
export function selectProduct(state: Market, product: number) {
  if (!products[product] || state.round >= segments.length) return state;
  return { ...state, product, negotiated: false, researched: false };
}
export function unitCost(state: Market) {
  const product = products[state.product];
  return product.cost - (state.negotiated ? product.discount : 0);
}
function expense(state: Market, cost: number, label: string) {
  return { ...state, cash: state.cash - cost, expenses: state.expenses + cost, ledger: [...state.ledger, { label, amount: -cost }] };
}
export function discover(state: Market) {
  if (state.researched || state.cash < 8 || state.round >= segments.length) return state;
  return { ...expense(state, 8, "Customer interviews"), researched: true };
}
export function negotiate(state: Market) {
  if (state.negotiated || state.cash < 4 || state.round >= segments.length) return state;
  return { ...expense(state, 4, "Supplier tasting/sample"), negotiated: true };
}
export function purchase(state: Market, qty: number) {
  const cost = qty * unitCost(state);
  if (state.round >= segments.length || !Number.isInteger(qty) || qty < 1 || qty > 30 || cost > state.cash) return state;
  return {
    ...expense(state, cost, `Bought ${qty} × ${products[state.product].name}`),
    stock: state.stock.map((n, i) => i === state.product ? n + qty : n),
    basis: state.basis.map((n, i) => i === state.product ? n + cost : n),
  };
}
export function demand(state: Market, price: number) {
  const cap = products[state.product].appeal[state.round];
  return Math.min(20, Math.max(0, 2 + Math.floor((cap - price) * .56)));
}
export function trade(state: Market, price: number) {
  if (state.round >= segments.length || !Number.isInteger(price) || price < 1 || price > 100) return state;
  const available = state.stock[state.product];
  const sold = Math.min(available, demand(state, price));
  const revenue = sold * price;
  const name = products[state.product].name;
  const history = `Round ${state.round + 1} · ${segments[state.round]} · ${sold} of ${available} ${name.toLowerCase()} sold at ${price} credits.`;
  return { ...state, round: state.round + 1, cash: state.cash + revenue, revenue: state.revenue + revenue, negotiated: false, researched: false,
    stock: state.stock.map((n, i) => i === state.product ? n - sold : n),
    basis: state.basis.map((n, i) => i === state.product && available ? n * (available - sold) / available : n),
    ledger: [...state.ledger, { label: `Sold ${sold} × ${name}`, amount: revenue }], history: [...state.history, history],
  };
}
