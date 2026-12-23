import { PageHeader } from "../../../components/primitives";
import { Speaking } from "../../../components/speaking";
export const metadata = { title: "Virtual Speaking Arena", description: "Practise an impromptu talk, use the optional microphone meter and download a Voice Receipt." };
export default function SpeakingPage() {
  return <><PageHeader label="Speaking Arena" title="Take the mic." copy="Pick a prompt and practise with a timer or microphone." tone="glacier" /><Speaking /></>;
}
