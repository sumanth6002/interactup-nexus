import { Directory } from "../../components/directory";
import { Action, PageHeader } from "../../components/primitives";
import { PathPreview } from "../../components/previews";
export const metadata = { title: "Opportunity Explorer", description: "Search, save and compare programmes, or follow a suggested InteractUp pathway." };
export default function Pathways() {
  return <><PageHeader label="Opportunity Explorer" title="Compare programmes." copy="Filter the directory and compare up to three opportunities." tone="butter"><Action href="/passport/" kind="text">Open Growth Passport</Action></PageHeader><section className="tone-glacier"><div className="wrap content"><details className="directory-extra"><summary>See suggested pathways</summary><PathPreview /></details></div></section><Directory explorer /></>;
}
