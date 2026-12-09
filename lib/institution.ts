export const modules = [
  ["Market Challenge", "Customer discovery, pricing and negotiation", "Janpath Market or a commercial circuit"],
  ["Leadership workshop", "Team decision-making and reflection", "Facilitated workshop space"],
  ["Business Pitch", "Structuring and defending an idea", "Presentation room"],
  ["AdMack", "Translating a brief into a campaign", "Creative workshop space"],
  ["Strategic mind games", "Problem-solving under constraints", "Team challenge space"],
  ["Delhi heritage circuit", "Connect design, history and public space", "India Gate and other timing-dependent locations"],
  ["Technical sprint", "Rapid prototyping and applied problem-solving", "Workshop space"],
] as const;

export function buildItinerary(days: number, selected: string[], objectives: string) {
  const list = modules.filter(([title]) => selected.includes(title));
  const order = list.length ? list : [modules[1], modules[0], modules[5]];
  const extensions = order.slice(days);
  const morning = ["Arrival, orientation and team briefing", "Briefing and applied workshop", "Team huddle and subject briefing", "Reflection and morning briefing", "Workshop preparation", "Team briefing and preparation", "Closing workshop and reflection"];
  return Array.from({ length: days }, (_, day) => {
    const [title, goal, location] = order[day % order.length];
    const extra = extensions.filter((_, index) => index % days === day);
    return {
      day: day + 1, morning: morning[day], title, location,
      midday: "13:30 · " + [title, ...extra.map(([name]) => name)].join(" + "),
      evening: day === days - 1 ? "16:30 · Faculty reflection and closing debrief" : "16:30 · Facilitated debrief and learning notes",
      goal: [[goal, ...extra.map(([, objective]) => objective)].join(" / "), objectives.trim()].filter(Boolean).join(". "),
    };
  });
}
