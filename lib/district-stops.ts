export const districtStops = [
  { id: "district-market", label: "Market", name: "Janpath Market" },
  { id: "district-arena", label: "Arena", name: "Speaking Arena" },
  { id: "district-immersion", label: "Immersion", name: "Delhi Immersion" },
  { id: "district-campus", label: "Campus", name: "Campus Commons" },
  { id: "district-workshop", label: "Workshop", name: "Project Workshop" },
  { id: "district-library", label: "Library", name: "Programme Library" },
  { id: "district-welcome", label: "Welcome", name: "Welcome Desk" },
] as const;

const routes = [
  ["experiences/market"],
  ["experiences/speak"],
  ["immersion", "institutions"],
  ["community"],
  ["experiences", "live-projects"],
  ["programmes", "pathways"],
  ["about", "join", "passport", "privacy", "offline"],
];

export function districtRoom(pathname: string) {
  const path = pathname.replace(/^\/|\/$/g, "");
  const room = routes.findIndex((entries) => entries.some((entry) => path === entry || path.startsWith(entry + "/")));
  return room < 0 ? districtStops.length - 1 : room;
}
