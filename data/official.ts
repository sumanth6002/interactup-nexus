export const official = {
  home: "https://www.interactup.in/",
  committee: "https://interactup.in/#committee",
  applications: "https://interactup.in/#portal",
  immersion: "https://www.interactup.in/immersion.html",
  contact: "https://wa.me/918383848516",
  phone: "+91 83838 48516",
  whatsapp: "https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0",
  instagram: "https://www.instagram.com/interactup/",
  linkedin: "https://www.linkedin.com/company/interactup/",
  startup: "https://forms.gle/HYiU5XBBmQqhFTzx6",
  nutrients: "https://forms.gle/HPDf9FKAobU9k91t7",
  hackathon: "https://unstop.com/hackathons/interactup-nexus-national-hackathon-interactup-1828645",
  checked: "2026-12-11",
} as const;

export const competitions = [
  {
    name: "The Great Debate",
    subject: "Delimitation and political representation",
    description: "Make a case for an assigned position, respond in crossfire and tackle a surprise motion.",
    closes: "2026-12-24T00:00:00+05:30",
    href: "https://unstop.com/competitions/the-great-debate-delimitation-and-the-future-of-political-representation-interactup-1839490",
  },
  {
    name: "InteractUp NEXUS National Hackathon",
    subject: "Web design and development",
    description: "Reimagine InteractUp’s digital experience in a multi-round challenge.",
    closes: "2026-12-31T00:00:00+05:30",
    href: official.hackathon,
  },
  {
    name: "Be a Co-Founder",
    subject: "Entrepreneurship and social experiences",
    description: "Research, design and test an idea for a venture around in-person social experiences.",
    closes: "2027-01-30T02:20:00+05:30",
    href: "https://unstop.com/competitions/be-a-co-founder-strangers-meet-and-event-hosting-interactup-1825465",
  },
  {
    name: "Valuation Vanguard 2026",
    subject: "Finance and live mentorship",
    description: "Learn financial modelling and apply it to a company research report.",
    closes: "2027-01-31T06:48:00+05:30",
    href: "https://unstop.com/competitions/valuation-vanguard-2026-live-mentorship-financial-modelling-and-valuation-from-basics-to-advanced-interactu-1839496",
  },
] as const;

export const eventRecaps = [
  { title: "MockPress 2.0", type: "Video · LinkedIn", description: "Watch a participant respond to questions in a mock press conference.", href: "https://www.linkedin.com/posts/interactup_interactup-is-dedicated-to-nurturing-essential-activity-7425191412180140032-0ejw" },
  { title: "The Intense Speaking Battle", type: "Event recap · LinkedIn", description: "See InteractUp’s national finale for debate, turncoat and impromptu speaking.", href: "https://www.linkedin.com/posts/interactup_interactup-theintensespeakingbattle-grandfinale-activity-7410599963849633792-IA9L" },
] as const;

export const communityReach = { members: "6,000+", campuses: "45+" } as const;

export const immersionTerms = { rate: 3000, minimum: 20, minDays: 2, maxDays: 7 };
export const money = (amount: number) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 0,
}).format(amount);

export function estimate(cohort: number, days: number) {
  const { rate, minimum, minDays, maxDays } = immersionTerms;
  if (!Number.isSafeInteger(cohort) || !Number.isSafeInteger(days) ||
      cohort < minimum || cohort > Math.floor(Number.MAX_SAFE_INTEGER / (rate * maxDays)) ||
      days < minDays || days > maxDays) return null;
  return { perStudent: days * rate, total: cohort * days * rate };
}

export const projects = [
  { name: "Mystery Audit", type: "Past project", text: "Trained observers assessed customer experience and branch service quality in multiple Indian cities." },
  { name: "Fixed Asset Audit", type: "Past project", text: "Physical asset verification, tagging and location reconciliation." },
  { name: "Stock Audit", type: "Past project", text: "Physical inventory checks in warehouses and retail settings." },
  { name: "Market & Youth Research", type: "Published track", text: "Primary field surveys, retail checks and youth consumer research." },
  { name: "Campus Activation", type: "Published track", text: "Campus outreach, product launches and youth awareness drives." },
  { name: "Managed Corporate Competitions", type: "Published track", text: "Case competitions, pitch events and talent discovery." },
];

export const destinations = [
  ["India Gate", "A civic landmark for reflection and discussion around public space."],
  ["Connaught Place", "A commercial hub for observing retail and customer behaviour."],
  ["Janpath Market", "A street-market setting for customer discovery and negotiation."],
  ["Qutub Minar", "An architectural and historical stop on the wider Delhi circuit."],
  ["Humayun’s Tomb", "Garden architecture and heritage in a different part of the city."],
  ["Lotus Temple", "A landmark for observing form and design."],
  ["Red Fort", "A heritage stop subject to programme timing."],
  ["Dilli Haat", "Craft, artisan enterprise and small-business observation."],
  ["Pradhanmantri Sangrahalaya", "An optional museum stop focused on governance and leadership."],
  ["National Museum", "Galleries spanning art, history and material culture."],
  ["Lodhi Garden", "A green space for heritage exploration and group reflection."],
  ["Purana Qila & Rajghat", "Additional historical and memorial destinations."],
];
