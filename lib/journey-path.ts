import { ribbonPath } from "./ribbon";

type Point = { x: number; y: number };

type JourneyLayout = {
  width: number;
  gutter: number;
  origin: { left: number; right: number; y: number; amplitude: number; departure: number };
  chapters: { top: number; padding: number }[];
  finish: number;
};

const coordinate = (point: Point) => `${point.x.toFixed(2)} ${point.y.toFixed(2)}`;

export function createJourneyPath({ width, gutter, origin, chapters, finish }: JourneyLayout) {
  const openingPath = ribbonPath(origin.left, origin.right, origin.y, origin.amplitude);
  let path = openingPath;
  const right = width - gutter;
  let side = right;
  const start = Math.max(origin.y + 42, origin.departure + 15, (chapters[0]?.top ?? finish) + 6);
  const run = right - origin.right;
  const drop = start - origin.y;
  path += ` C${coordinate({ x: origin.right + run * .40, y: origin.y })} ${coordinate({ x: right, y: origin.y + drop * .42 })} ${coordinate({ x: right, y: start })}`;

  const crossings = new Set([0, 2, 3, 5, 7]);
  let bottom = start;
  for (const [index, chapter] of chapters.entries()) {
    const entry = Math.max(bottom + 4, chapter.top + chapter.padding * .17);
    path += ` L${coordinate({ x: side, y: entry })}`;
    if (crossings.has(index)) {
      const next = side === right ? gutter : right;
      const delta = next - side;
      const drop = chapter.padding * .54;
      const center = entry + drop * .54;
      bottom = entry + drop;
      path += ` C${coordinate({ x: side, y: entry + drop * .32 })} ${coordinate({ x: side + delta * .16, y: center })} ${coordinate({ x: side + delta * .33, y: center })}`;
      path += ` C${coordinate({ x: side + delta * .58, y: center })} ${coordinate({ x: next, y: entry + drop * .68 })} ${coordinate({ x: next, y: bottom })}`;
      side = next;
    } else {
      const inset = side === right ? -9 : 9;
      bottom = entry + chapter.padding * .42;
      path += ` C${coordinate({ x: side + inset, y: entry + chapter.padding * .12 })} ${coordinate({ x: side + inset, y: bottom - chapter.padding * .12 })} ${coordinate({ x: side, y: bottom })}`;
    }
  }
  const arrival = Math.max(bottom + 25, finish);
  path += ` L${coordinate({ x: side, y: arrival - 25 })} Q${coordinate({ x: side, y: arrival })} ${coordinate({ x: side + (side === right ? -26 : 26), y: arrival })}`;
  return { path, openingPath, height: Math.ceil(arrival + 12) };
}

type Sample = { y: number; length: number };

export function distanceAtHeight(samples: readonly Sample[], height: number) {
  const first = samples[0];
  const last = samples[samples.length - 1];
  if (height <= first.y) return first.length;
  if (height >= last.y) return last.length;

  let low = 0;
  let high = samples.length - 1;
  while (high - low > 1) {
    const middle = (low + high) >>> 1;
    if (samples[middle].y < height) low = middle;
    else high = middle;
  }
  const from = samples[low];
  const to = samples[high];
  const fraction = (height - from.y) / (to.y - from.y);
  return from.length + (to.length - from.length) * fraction;
}
