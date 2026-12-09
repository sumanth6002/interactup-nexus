import { Directory } from "../../components/directory";
import { PageHeader } from "../../components/primitives";
export const metadata = { title: "Programmes", description: "Explore InteractUp’s published initiatives and find one that fits your interests." };
export default function Programmes() {
  return <div className="programme-directory"><PageHeader label="Programme directory" title="Find your way in." copy="Build a skill, meet people who share your interests or get involved in hands-on work." /><Directory /></div>;
}
