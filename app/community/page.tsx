import { ArrowUpRight } from "lucide-react";
import { Action, PageHeader } from "../../components/primitives";
import { official } from "../../data/official";
export const metadata = { title: "Community", description: "Discover InteractUp’s peer circles, campus partnerships and meetup tools." };
const communityLinks = [
  ["/community/table/", "Host a discussion"],
  ["/colleges/", "Start a campus chapter"],
  ["/opportunities/", "Find a competition"],
  ["/stories/", "Read event stories"],
] as const;

export default function Community() {
  return <><PageHeader label="Community" title="Pull up a chair." copy="Join peer practice, speaking sessions and Connect Circle meetups." tone="butter"><Action href={official.whatsapp} external>Join the official community</Action></PageHeader>
  <section className="wrap content community-home"><div><h2>Find a conversation</h2><p>Connect Circle brings members together for peer support and social meetups.</p><Action href="/programmes/connect-circle/" kind="outline">Explore Connect Circle</Action></div>
  <div className="community-links">{communityLinks.map(([href, text]) => <a href={href} key={href}><strong>{text}</strong><ArrowUpRight aria-hidden /></a>)}</div></section></>;
}
