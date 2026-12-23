import { official } from "./official";

export type Story = {
  slug: string;
  title: string;
  category: "International" | "Speaking" | "Leadership" | "Entrepreneurship";
  status: "Event recap" | "Announcement" | "Published format";
  date: string;
  summary: string;
  context: string;
  source: { href: string; label: string };
  media?: { href: string; label: string };
  extra?: { href: string; label: string };
  programme: string;
};

export const stories: readonly Story[] = [
  {
    slug: "brics-diplomatic-championship",
    title: "Inside the BRICS Diplomatic Championship",
    category: "International", status: "Event recap", date: "November 2026",
    summary: "A diplomacy simulation at InteractUp’s November International Youth Summit.",
    context: "Participants took on the role of country delegations, presented their positions and answered questions from other teams. In a participant account shared on InteractUp’s company page, the team representing South Africa reported finishing second.",
    source: { href: official.linkedin, label: "InteractUp’s November summit and participant updates" },
    media: { href: "https://www.instagram.com/interactup/reel/DgfC5huvNvr/", label: "Open the finals reel on Instagram" },
    programme: "international",
  },
  {
    slug: "intense-speaking-battle",
    title: "The Intense Speaking Battle",
    category: "Speaking", status: "Event recap", date: "2025",
    summary: "A national speaking finale covering debate, turncoat, JAM, mock press and extempore.",
    context: "At the finale, speakers had to defend positions, change perspectives and respond to questions under time pressure. InteractUp’s recap names the judging panel and describes how the different formats tested clarity and composure.",
    source: { href: "https://www.linkedin.com/posts/interactup_interactup-theintensespeakingbattle-grandfinale-activity-7410599963849633792-IA9L", label: "InteractUp’s grand finale recap" },
    media: { href: "https://interactup.in/gallery", label: "See speaking clips in the official gallery" },
    programme: "fluency",
  },
  {
    slug: "consulting-pitch-extempore",
    title: "From consulting insights to the pitch floor",
    category: "Leadership", status: "Event recap", date: "2025",
    summary: "A talk by consultant Hari Shankar, followed by business pitches and head-to-head extempore.",
    context: "InteractUp’s weekend recap describes a session on consulting, communication and deck preparation. Participants pitched ideas, took questions and tried an extempore round.",
    source: { href: "https://www.linkedin.com/posts/interactup_interactup-consulting-businesspitch-activity-7371458204993658880-BniC", label: "InteractUp’s consulting and pitch recap" },
    programme: "inspiretalk",
  },
  {
    slug: "international-youth-summit",
    title: "International Youth Summit",
    category: "International", status: "Announcement", date: "December 2026 edition",
    summary: "The published agenda covered employability, entrepreneurship and cultural exchange.",
    context: "InteractUp announced the online summit for 20 December 2026. The associated Position Challenge listing showed a later registration cutoff. Check the organiser’s update for the status of this edition.",
    source: { href: official.linkedin, label: "InteractUp’s December summit announcement" },
    media: { href: "https://www.instagram.com/interactup/reel/DgWQaw6gdbm/", label: "Open the summit announcement reel" },
    extra: { href: "https://api.unstop.com/competitions/international-youth-summit-position-challenge-dec-2026-edition-interactup-1825463", label: "Published selection challenge" },
    programme: "international",
  },
  {
    slug: "shark-tank-challenge",
    title: "Shark Tank product challenge",
    category: "Entrepreneurship", status: "Published format", date: "2026 edition",
    summary: "Five minutes to develop an idea from a brief. Three minutes to pitch it.",
    context: "InteractUp’s listing describes an individual product innovation challenge. Each cohort receives a problem statement and participants pitch their own solutions to a panel.",
    source: { href: "https://api.unstop.com/competitions/shark-tank-interactup-1804878", label: "InteractUp’s competition brief on Unstop" },
    programme: "startup-group",
  },
  {
    slug: "personal-branding-leadership-talks",
    title: "Leadership Talks Season 2",
    category: "Leadership", status: "Announcement", date: "Season 2",
    summary: "A personal branding session announced with Manya Goel, CA Sai Charan ACMA and host Aditya Govil.",
    context: "The published agenda focused on professional visibility, LinkedIn, creating content and building credibility while still a student.",
    source: { href: "https://www.linkedin.com/posts/interactup_interactup-leadershiptalks-personalbranding-activity-7468603948656979968-AtRX", label: "InteractUp’s Leadership Talks announcement" },
    programme: "personal-branding",
  },
  {
    slug: "independence-day-special",
    title: "Independence Day special",
    category: "Speaking", status: "Event recap", date: "2025",
    summary: "Career insights from Anubhav Goswami alongside debate and extempore rounds.",
    context: "InteractUp’s recap identifies Goswami as an Industrial Project Leader at Airbus at the time of the session. It names Shrotriya Banerjee as debate winner and Raseela Noorudeen as extempore winner.",
    source: { href: "https://www.linkedin.com/posts/interactup_interactup-learningtogether-debateanddiscussion-activity-7364244654159990786-HBe2", label: "InteractUp’s session and winners recap" },
    programme: "inspiretalk",
  },
  {
    slug: "weekend-startup-session",
    title: "The weekend startup session",
    category: "Entrepreneurship", status: "Event recap", date: "2025",
    summary: "Vrushab Gosar discussed finding a team, winning customers and growing a venture.",
    context: "InteractUp’s recap identifies Gosar as founder and CEO of Daile Pay India at the time. The session also included speed debate and extempore.",
    source: { href: "https://www.linkedin.com/posts/interactup_interactup-entrepreneurship-debate-activity-7367094938058051585-hVW2", label: "InteractUp’s startup session recap" },
    programme: "startup-group",
  },
  {
    slug: "philosophize",
    title: "Philosophize",
    category: "Speaking", status: "Published format", date: "2026 edition",
    summary: "Interpret an abstract image and explain the perspective you see in it.",
    context: "InteractUp’s published format gives participants an image, a short preparation window and time to explain the ideas or values they see in it.",
    source: { href: "https://unstop.com/competitions/philosophize-think-on-the-floor-interactup-1697909/amp", label: "InteractUp’s Philosophize listing" },
    programme: "fluency",
  },
  {
    slug: "strat-x",
    title: "STRAT-X",
    category: "Entrepreneurship", status: "Published format", date: "2026 edition",
    summary: "Develop a national strategy for supporting students across India’s college ecosystem.",
    context: "The organiser’s brief asks shortlisted teams to turn their research into a strategy deck and a practical execution roadmap for undergraduate and postgraduate colleges.",
    source: { href: "https://unstop.com/competitions/interactup-strat-x-from-idea-to-national-level-execution-interactup-1622758/amp", label: "InteractUp’s STRAT-X listing" },
    programme: "blueprint-syndicate",
  },
  {
    slug: "great-debate",
    title: "The Great Debate",
    category: "Speaking", status: "Published format", date: "2026 edition",
    summary: "Defend an assigned position on delimitation, take questions and respond to a surprise motion.",
    context: "The company announcement gave 13 December as the event date. The organiser’s Unstop listing shows a 24 December registration deadline. Check with InteractUp about the schedule.",
    source: { href: "https://api.unstop.com/competitions/the-great-debate-delimitation-and-the-future-of-political-representation-interactup-1839490", label: "InteractUp’s Great Debate listing" },
    media: { href: "https://www.instagram.com/interactup/reel/DgvjMiUSvQc/", label: "Open the original debate promo" },
    extra: { href: official.linkedin, label: "InteractUp’s event announcement" },
    programme: "fluency",
  },
  {
    slug: "committee-selection",
    title: "National Core Committee challenge",
    category: "Leadership", status: "Published format", date: "2026 edition",
    summary: "A multi-stage selection challenge centred on communication, problem-solving and execution.",
    context: "The published challenge describes building and presenting ideas and discussing leadership decisions with the panel.",
    source: { href: "https://unstop.com/competitions/interactup-national-skill-development-challenge-2026-interactup-1724707/amp", label: "InteractUp’s committee challenge listing" },
    programme: "college-chapters",
  },
];

export const featuredStories = stories.slice(0, 3);
export const storyHref = (slug: string) => "/stories/" + slug + "/";
