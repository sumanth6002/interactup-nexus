import { PageHeader } from "../../../components/primitives";
import { Pitch } from "../../../components/pitch";
export const metadata = { title: "Business Pitch Studio", description: "Write, present and rehearse a seven-beat business pitch." };
export default function PitchPage() {
  return <><PageHeader label="Business Pitch Studio" title="Make your case." copy="Outline your pitch in seven beats, then rehearse against the clock." tone="cherry" /><Pitch /></>;
}
