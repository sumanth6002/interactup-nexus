import { Institutions } from "../../components/institutions";
import { PageHeader } from "../../components/primitives";
export const metadata = { title: "Institution Studio", description: "Configure a Delhi immersion itinerary, estimate the starting budget and download a proposal PDF." };
export default function InstitutionsPage() {
  return <><PageHeader label="Institution Studio" title="Plan a cohort experience." copy="Assemble a working itinerary for New Delhi and calculate the starting investment using InteractUp’s published rate." tone="glacier" /><Institutions /></>;
}
