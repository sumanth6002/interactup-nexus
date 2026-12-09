import { Directory } from "../../components/directory";
import { Action, PageHeader } from "../../components/primitives";
import { PathPreview } from "../../components/previews";
export const metadata = { title: "Opportunity Explorer", description: "Search, save and compare programmes, or follow a suggested InteractUp pathway." };
export default function Pathways() {
  return <><PageHeader label="Opportunity Explorer" title="Choose what to work on." copy="Explore suggested pathways or compare programmes by format, interest and audience." tone="butter"><Action href="/passport/">Open Growth Passport</Action></PageHeader><section className="tone-glacier"><div className="wrap content stack"><h2>Suggested pathways</h2><PathPreview /></div></section><Directory explorer /></>;
}
