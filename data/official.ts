export const official = {
  home: "https://www.interactup.in/",
  immersion: "https://www.interactup.in/immersion.html",
  contact: "https://wa.me/918383848516",
  phone: "+91 83838 48516",
  whatsapp: "https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0",
  instagram: "https://www.instagram.com/interactup/",
  linkedin: "https://www.linkedin.com/company/interactup/",
  startup: "https://forms.gle/HYiU5XBBmQqhFTzx6",
  nutrients: "https://forms.gle/HPDf9FKAobU9k91t7",
  hackathon: "https://unstop.com/hackathons/interactup-nexus-national-hackathon-interactup-1828645",
  checked: "2026-12-08",
} as const;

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
