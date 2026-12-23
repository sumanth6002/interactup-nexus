import { official } from "../../data/official";
import { Action, PageHeader } from "../../components/primitives";

export const metadata = { title: "Join InteractUp", description: "Find official InteractUp registration, community and partnership channels." };

export default function Join() {
  return <>
    <PageHeader label="Registration & contact" title="Join InteractUp." copy="Join the free core community or check what’s open for applications." tone="butter">
      <div className="actions">
        <Action href={official.whatsapp} external>Official WhatsApp community</Action>
        <Action href={official.applications} kind="outline" external>Find an application</Action>
      </div>
    </PageHeader>
    <section className="wrap content stack">
      <h2>Find the right contact</h2>
      <div className="compact-links">
        <Action href="/colleges/" kind="text">For colleges</Action>
        <Action href="/partners/" kind="text">For brands</Action>
        <Action href="/opportunities/" kind="text">Competitions and events</Action>
        <Action href={official.contact} kind="text" external>Contact InteractUp on WhatsApp</Action>
        <Action href={official.contact + "?text=" + encodeURIComponent("I’m interested in volunteering with InteractUp. Could you share the next steps?")} kind="text" external>Ask about volunteering</Action>
        <Action href={official.home} kind="text" external>Official site and Team Login</Action>
      </div>
      <p className="note">Some programmes and institutional experiences have separate fees or eligibility requirements.</p>
      <div className="actions"><Action href={official.linkedin} kind="text" external>LinkedIn</Action><Action href={official.instagram} kind="text" external>Instagram</Action></div>
    </section>
  </>;
}
