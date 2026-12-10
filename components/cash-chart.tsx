import { startCredits, type Trade } from "../lib/market";

export function CashChart({ ledger }: { ledger: Trade[] }) {
  const balances = [startCredits];
  for (const trade of ledger) balances.push(balances[balances.length - 1] + trade.amount);

  const last = balances.length - 1;
  const transactions = last === 1 ? "transaction" : "transactions";
  const left = 48, right = 420, top = 16, bottom = 120;
  const peak = Math.max(...balances);
  const step = 100 * Math.max(1, Math.ceil(peak / 400));
  const ceiling = Math.ceil(peak / step) * step;
  const y = (value: number) => bottom - (bottom - top) * value / ceiling;
  const ticks = Array.from({ length: 1 + ceiling / step }, (_, index) => index * step);
  const points = balances.map((balance, index) => ({
    x: left + (right - left) * index / Math.max(1, last),
    y: y(balance),
  }));
  const point = points[last];
  const segments = points.slice(1).map((end, index) => {
    const start = points[index];
    const mid = (start.x + end.x) / 2;
    return `C${mid} ${start.y} ${mid} ${end.y} ${end.x} ${end.y}`;
  });
  const start = `M${left} ${points[0].y}`;
  const lastStart = points[Math.max(0, last - 1)];

  return <figure className="cash-chart">
    <figcaption>Cash through the market · credits</figcaption>
    <svg viewBox="0 0 438 154" role="img" aria-label={`Opening cash ${startCredits} credits, current cash ${balances[last]} credits after ${last} ${transactions}.`}>
      {ticks.map((value) => <g key={`tick-${value}`}>
        <text x={left - 9} y={y(value)} textAnchor="end" dominantBaseline="middle">{value}</text>
        <line className="cash-grid" x1={left} x2={right} y1={y(value)} y2={y(value)} />
      </g>)}
      {last > 0 && <path className="cash-area" d={`${start} ${segments.join(" ")} V${bottom} H${left} Z`} />}
      {last > 1 && <path className="cash-history" d={`${start} ${segments.slice(0, -1).join(" ")}`} />}
      {last > 0 && <path className="cash-new" key={`seg-${last}`} d={`M${lastStart.x} ${lastStart.y} ${segments[last - 1]}`} pathLength="1" />}
      {points.slice(0, -1).map(({ x, y }, index) => <circle key={`pt-${index}`} cx={x} cy={y} r="2.4" />)}
      <circle className={last ? "cash-pin" : undefined} key={`pin-${last}`} cx={point.x} cy={point.y} r="4" />
      <text x={left} y={143}>Opening</text>
      {last > 0 && <text x={right} y={143} textAnchor="end">{last} {transactions}</text>}
    </svg>
  </figure>;
}
