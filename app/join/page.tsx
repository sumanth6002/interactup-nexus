import { official } from "../../data/official";
import { Action, PageHeader } from "../../components/primitives";
export const metadata = { title: "Join InteractUp", description: "Find official InteractUp registration, community and partnership channels." };
export default function Join() {
  return <><PageHeader label="Registration & contact" title="Make your move." copy="Choose an official community, registration or partnership channel." tone="butter" />
    <section className="wrap content panels"><div className="stack"><h2>Join the community</h2>
      <Action href={official.whatsapp} external>Official WhatsApp community</Action><Action href={official.nutrients} external kind="outline">Apply to Mind Nutrients</Action><Action href={official.startup} external kind="outline">Submit a startup pitch</Action><Action href={official.contact + "?text=" + encodeURIComponent("I’m interested in volunteering with InteractUp. Could you share the next steps?")} external kind="outline">Ask about volunteering</Action></div>
    <div className="panel stack tone-glacier"><h2>Talk to the team</h2><p>For chapter, institutional, corporate and programme questions, contact InteractUp on WhatsApp at {official.phone}.</p><Action href={official.contact} external>Contact InteractUp</Action><Action href="/institutions/" kind="outline">Plan a cohort visit</Action><Action href={official.home} kind="text" external>Official site &amp; member login</Action></div></section></>;
}
