"use client";

import { districtIndex } from "../lib/district-stops";
import { useEffect, useState } from "react";
import { destinations } from "../data/official";
import { useDistrictCue } from "./district-site";

const stops = [
  { index: 0, x: 82, y: 133 },
  { index: 2, x: 198, y: 187 },
  { index: 1, x: 307, y: 101 },
  { index: 7, x: 431, y: 154 },
  { index: 3, x: 554, y: 98 },
].map(({ index, ...point }) => ({ ...point, name: destinations[index][0], detail: destinations[index][1] }));

const links = [
  "M82 133 C126 133 152 187 198 187",
  "M198 187 C244 187 252 101 307 101",
  "M307 101 C359 101 379 154 431 154",
  "M431 154 C478 154 509 98 554 98",
];

export function DelhiRoute() {
  const [active, setActive] = useState(0);
  const setCue = useDistrictCue();
  useEffect(() => setCue(districtIndex.immersion, [0, 2, 1, -1, -1][active]), [active, setCue]);
  const next = (active + 1) % stops.length;
  const stop = stops[active];
  return <section className="delhi-route tone-glacier" aria-labelledby="delhi-circuit">
    <div className="wrap content">
      <div className="delhi-route-heading">
        <h2 id="delhi-circuit">A route through Delhi.</h2>
        <p>Explore published stops on an illustrative route. Actual stops depend on your cohort and schedule.</p>
      </div>
      <div className="delhi-route-board">
        <svg viewBox="0 0 640 260" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <path className="route-grid" d="M0 52H640M0 208H640M47 0V260M591 0V260M0 130H640M320 0V260" />
          {links.map((path, i) => <path className="route-segment" key={path} data-traced={i < active || undefined} d={path} pathLength="1" />)}
          {stops.map(({ x, y, name }, i) => <g key={name} className="map-stop" data-active={i === active || undefined}>
            <circle className="map-halo" cx={x} cy={y} r="22" />
            <circle className="map-node" cx={x} cy={y} r="9" />
            <text x={x} y={y < 130 ? y - 24 : y + 36} textAnchor="middle">{String(i + 1).padStart(2, "0")}</text>
          </g>)}
        </svg>
        <div className="delhi-route-detail stack" aria-live="polite">
          <div className="delhi-stop-copy" key={stop.name}>
            <small>STOP {String(active + 1).padStart(2, "0")} / {stops.length}</small>
            <h3>{stop.name}</h3>
            <p>{stop.detail}</p>
          </div>
        </div>
      </div>
      <ol className="delhi-route-stops" aria-label="Illustrative Delhi circuit stops">
        {stops.map(({ name }, i) => <li key={name}><button className="chip" data-world-control={i === next ? districtIndex.immersion : undefined}
          aria-pressed={i === active} onClick={() => setActive(i)}>{name}</button></li>)}
      </ol>
    </div>
  </section>;
}
