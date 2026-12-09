import { ArrowUpRight } from "lucide-react";
import { Action, PageHeader } from "../../components/primitives";
import { official } from "../../data/official";
export const metadata = { title: "Community", description: "Discover InteractUp’s peer circles, campus partnerships and meetup tools." };
export default function Community() {
  return <><PageHeader label="Community & campus" title="Pull up a chair." copy="Find peer circles, make a discussion happen or propose a chapter at your college." tone="butter"><Action href={official.whatsapp} external>Join the official WhatsApp group</Action></PageHeader>
  <section className="wrap content community-home"><div><h2>Start with a conversation.</h2><p>InteractUp’s student community brings together peer learning, speaking practice and mock interviews. Connect Circle hosts peer-led wellness and social meetups.</p><Action href="/programmes/connect-circle/" kind="outline">Explore Connect Circle</Action></div>
  <div className="community-links"><a href="/community/table/"><span>FACILITATE A MEETUP</span><strong>Table Mode</strong><ArrowUpRight aria-hidden /></a><a href="/community/chapter/"><span>BRING IT TO CAMPUS</span><strong>Chapter Launch Studio</strong><ArrowUpRight aria-hidden /></a></div></section></>;
}
