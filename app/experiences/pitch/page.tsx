import { PageHeader } from "../../../components/primitives";
import { Pitch } from "../../../components/pitch";
export const metadata = { title: "Business Pitch Studio", description: "Write, present and rehearse a seven-beat business pitch." };
export default function PitchPage() {
  return <><PageHeader label="Experience Lab / Business Pitch Studio" title="Make your case." copy="Work through seven pitch beats, then turn your outline into a timed rehearsal." tone="cherry" /><Pitch /></>;
}
