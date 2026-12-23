const rooms = {
  library: { id: "district-library", label: "Library", name: "Programme Library", open: "/programmes/" },
  workshop: { id: "district-workshop", label: "Workshop", name: "Project Workshop", open: "/experiences/" },
  arena: { id: "district-arena", label: "Arena", name: "Speaking Arena", open: "/experiences/speak/" },
  market: { id: "district-market", label: "Market", name: "Janpath Market", open: "/experiences/market/" },
  immersion: { id: "district-immersion", label: "Immersion", name: "Delhi Immersion", open: "/immersion/" },
  campus: { id: "district-campus", label: "Campus", name: "Campus Commons", open: "/community/" },
  welcome: { id: "district-welcome", label: "Welcome", name: "Welcome Desk", open: "/join/" },
} as const;

type Room = keyof typeof rooms;
const order = ["library", "workshop", "arena", "market", "immersion", "campus", "welcome"] as const;
export const districtStops = order.map((key) => ({ key, ...rooms[key] }));
export const districtIndex = Object.fromEntries(order.map((key, index) => [key, index])) as Record<Room, number>;

export const districtGuides = [
  ["Programmes", rooms.library.open],
  ["Events & Stories", "/stories/"],
  ["For Colleges", "/colleges/"],
  ["For Brands", "/partners/"],
] as const;

const routes: [Room, string[]][] = [
  ["arena", ["experiences/speak"]],
  ["market", ["experiences/market"]],
  ["library", ["programmes", "pathways"]],
  ["workshop", ["experiences", "live-projects"]],
  ["immersion", ["immersion", "institutions"]],
  ["campus", ["community", "opportunities", "stories", "colleges"]],
];

export const labStations = [
  { key: "workshop", label: "Workshop", name: "Project Workshop", href: "/experiences/" },
  { key: "arena", label: "Speaking", name: "Speaking Arena", href: "/experiences/speak/" },
  { key: "market", label: "Market", name: "Janpath Market", href: "/experiences/market/" },
  { key: "pitch", label: "Pitch", name: "Business Pitch Studio", href: "/experiences/pitch/" },
  { key: "admack", label: "AdMack", name: "AdMack Creative Studio", href: "/experiences/admack/" },
] as const;

export type LabStationKey = typeof labStations[number]["key"];

export function isMarketPitchPassage(from: LabStationKey | null, to: LabStationKey | null | undefined) {
  return (from === "market" && to === "pitch") || (from === "pitch" && to === "market");
}

export function labStation(pathname: string): LabStationKey | null {
  const path = pathname.replace(/^\/|\/$/g, "");
  if (path === "experiences") return "workshop";
  if (path === "experiences/speak") return "arena";
  if (path === "experiences/market") return "market";
  if (path === "experiences/pitch") return "pitch";
  if (path === "experiences/admack") return "admack";
  return null;
}

export function districtRoom(pathname: string) {
  const path = pathname.replace(/^\/|\/$/g, "");
  const room = routes.find(([, entries]) => entries.some((entry) => path === entry || path.startsWith(entry + "/")));
  return districtIndex[room?.[0] ?? "welcome"];
}
