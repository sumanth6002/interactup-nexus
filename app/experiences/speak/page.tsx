import { PageHeader } from "../../../components/primitives";
import { Speaking } from "../../../components/speaking";
export const metadata = { title: "Virtual Speaking Arena", description: "Practise an impromptu talk, use the optional microphone meter and download a Voice Receipt." };
export default function SpeakingPage() {
  return <><PageHeader label="Experience Lab / Speaking Arena" title="Take the mic." copy="Choose a room, respond to a prompt and build a record of your speaking practice." tone="glacier" /><Speaking /></>;
}
