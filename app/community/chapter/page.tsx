import { Chapter } from "../../../components/chapter";
import { PageHeader } from "../../../components/primitives";
export const metadata = { title: "Chapter Launch Studio", description: "Draft a faculty outreach letter, chapter overview, first activity plan and launch checklist." };
export default function ChapterPage() {
  return <><PageHeader label="Chapter Launch Studio" title="Draft your chapter plan." copy="Choose a first activity and prepare an outreach note for faculty and InteractUp." tone="glacier" /><Chapter /></>;
}
