import { official } from "../../data/official";
import { Action, PageHeader } from "../../components/primitives";
export const metadata = { title: "Join InteractUp", description: "Find official InteractUp registration, community and partnership channels." };
export default function Join() {
  return <><PageHeader label="Registration & contact" title="Make your move." copy="Choose an official community, registration or partnership channel." tone="butter" />
    <section className="wrap content panels"><div className="stack"><h2>Join the free community</h2>
      <p>Core membership is free. Some coaching, programmes and institutional experiences have separate fees or eligibility requirements.</p>
      <Action href={official.whatsapp} external>Official WhatsApp community</Action><Action href="/opportunities/" kind="outline">Find competitions and events</Action><Action href={official.applications} external kind="outline">Official application portal</Action><Action href={official.contact + "?text=" + encodeURIComponent("I’m interested in volunteering with InteractUp. Could you share the next steps?")} external kind="outline">Ask about volunteering</Action></div>
    <div className="panel stack tone-glacier"><h2>Talk to the team</h2><p>For chapter, institutional, corporate and programme questions, contact InteractUp on WhatsApp at {official.phone}.</p><Action href={official.contact} external>Contact InteractUp</Action><Action href="/institutions/" kind="outline">Plan a cohort visit</Action><Action href="/partners/" kind="outline">Explore company and brand partnerships</Action><Action href={official.home} kind="text" external>Open the official site for Team Login</Action>
      <div className="actions"><Action href={official.linkedin} kind="text" external>LinkedIn</Action><Action href={official.instagram} kind="text" external>Instagram</Action></div></div></section></>;
}
