import { official } from "./official";

export const categories = ["Soft Skills & Stage", "Hard Skills & Careers", "Execution & Startups", "Wellness & Global", "Institutional"] as const;
export const audiences = ["Students", "Professionals", "Founders", "Institutions", "Creatives"] as const;
type Category = typeof categories[number];
type Audience = typeof audiences[number];

type Programme = {
  slug: string;
  name: string;
  category: Category;
  audience: Audience[];
  description: string;
  skills: string[];
  format: string;
  eligibility?: string;
  price?: string;
  duration?: string;
  source: string;
  verified: string;
  registration?: string;
  preview?: string;
};

type Entry = Omit<Programme, "source" | "verified"> & { source?: string };
const entries: Entry[] = [
  { slug: "student-community", name: "Core Student Community", category: categories[0], audience: ["Students"], description: "Practise interviews, tackle skill-building challenges and learn alongside peers.", skills: ["Communication", "Leadership"], format: "Peer network", registration: official.whatsapp, preview: "/community/table/" },
  { slug: "professionals", name: "InteractUp Professionals", category: categories[1], audience: ["Professionals"], description: "Meet working professionals across industries through domain circles, city meetups and shared referrals.", skills: ["Networking", "Leadership"], format: "Online and in person" },
  { slug: "fluency", name: "Fluency & Weekend Sessions", category: categories[0], audience: ["Students", "Professionals"], description: "Find weekly fluency practice, extempore speaking and debates with a peer group.", skills: ["Communication", "Public speaking"], format: "Recurring practice", price: "Advertised as free for weekly fluency and weekend sessions", registration: official.whatsapp, preview: "/experiences/speak/" },
  { slug: "mind-nutrients", name: "Mind Nutrients", category: categories[1], audience: ["Students", "Professionals"], description: "Study a practical framework, then teach it to a small group. Topics include AI workflows, strategy and valuation.", skills: ["Communication", "Analysis"], format: "Peer learning", eligibility: "Invite only", duration: "Weekly; 10-minute peer teaching slots", registration: official.nutrients },
  { slug: "live-projects", name: "Live Projects", category: categories[2], audience: ["Students", "Institutions", "Professionals"], description: "Explore fieldwork such as customer experience audits, stock and asset verification, and primary research.", skills: ["Analysis", "Teamwork"], format: "Field projects", preview: "/live-projects/" },
  { slug: "inspiretalk", name: "InspireTalk", category: categories[0], audience: ["Students", "Professionals", "Founders"], description: "Hear founders, industry leaders and executives discuss how they make decisions and build careers.", skills: ["Leadership", "Networking"], format: "Speaker series" },
  { slug: "theatre", name: "Theatre Group", category: categories[0], audience: ["Students", "Creatives"], description: "Develop expressive communication through acting, storytelling and scriptwriting.", skills: ["Public speaking", "Creativity"], format: "Creative collective", preview: "/experiences/speak/" },
  { slug: "personal-branding", name: "LinkedIn Personal Branding", category: categories[1], audience: ["Students", "Professionals"], description: "Get peer support with professional visibility, profiles and CVs.", skills: ["Communication", "Networking"], format: "Peer learning", price: "A paid option is mentioned; confirm the current fee" },
  { slug: "blueprint-syndicate", name: "Blueprint Syndicate", category: categories[2], audience: ["Students", "Founders"], description: "Pressure-test business models and develop ideas with collaborators.", skills: ["Entrepreneurship", "Analysis"], format: "Peer learning", preview: "/experiences/pitch/" },
  { slug: "startup-group", name: "Start-Up Group", category: categories[2], audience: ["Founders", "Students"], description: "Share early ideas, test prototypes, meet potential collaborators and rehearse venture pitches.", skills: ["Entrepreneurship", "Leadership"], format: "Founder network", registration: official.startup, preview: "/experiences/pitch/" },
  { slug: "connect-circle", name: "Connect Circle", category: categories[3], audience: ["Students", "Professionals"], description: "Take part in peer-led wellness circles and social mixers.", skills: ["Community", "Communication"], format: "Peer network", preview: "/community/table/" },
  { slug: "social", name: "InteractUp Social", category: categories[3], audience: ["Students", "Professionals"], description: "Explore volunteering and community welfare initiatives.", skills: ["Community", "Teamwork"], format: "Volunteering" },
  { slug: "international", name: "InteractUp International", category: categories[3], audience: ["Students", "Professionals"], description: "Explore youth summits, cross-border collaborations and cultural exchange.", skills: ["Leadership", "Networking"], format: "Exchange and summits" },
  { slug: "delhi-immersion", name: "University Immersion · New Delhi", category: categories[4], audience: ["Institutions", "Students"], description: "Bring a university cohort to Delhi for workshops, facilitated debriefs, live market tasks and cultural stops.", skills: ["Teamwork", "Entrepreneurship", "Public speaking"], format: "In-person cohort", eligibility: "Institutional cohorts of 20 or more", price: "From ₹3,000 per student per day", duration: "2–7 days", source: official.immersion, preview: "/immersion/" },
  { slug: "college-chapters", name: "College Chapter Partnerships", category: categories[4], audience: ["Institutions", "Students"], description: "Work with InteractUp’s National Committees on campus competitions, projects and other student opportunities.", skills: ["Leadership", "Community"], format: "Institutional partnership", preview: "/community/chapter/" },
];

export const programmes: Programme[] = entries.map((entry) => ({
  ...entry, source: entry.source ?? official.home, verified: official.checked,
}));

export const labs = [
  { id: "speak", name: "Speaking Arena", descriptor: "Take the mic", text: "Rehearse against the clock in a simulated room and turn your session into a Voice Receipt.", color: "glacier" },
  { id: "market", name: "Market Challenge", descriptor: "Find your margin", text: "Buy stock, find your customers and choose what to charge across three trading rounds.", color: "butter" },
  { id: "pitch", name: "Business Pitch Studio", descriptor: "Make your case", text: "Structure a business idea, build your pitch and rehearse it one beat at a time.", color: "snow" },
  { id: "admack", name: "AdMack Creative Studio", descriptor: "Give ideas a look", text: "Turn an unusual product brief into an original campaign poster you can download.", color: "glacier" },
] as const;
