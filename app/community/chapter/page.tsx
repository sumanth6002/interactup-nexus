import { Chapter } from "../../../components/chapter";
import { PageHeader } from "../../../components/primitives";
export const metadata = { title: "Chapter Launch Studio", description: "Draft a faculty outreach letter, chapter overview, first activity plan and launch checklist." };
export default function ChapterPage() {
  return <><PageHeader label="Community / Chapter Launch Studio" title="Bring it to campus." copy="Draft the first plan for an InteractUp chapter and prepare to discuss it with your college and the organisation." tone="glacier" /><Chapter /></>;
}
