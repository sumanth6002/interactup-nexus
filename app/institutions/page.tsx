import { Institutions } from "../../components/institutions";
import { PageHeader } from "../../components/primitives";
export const metadata = { title: "Institution Studio", description: "Configure a Delhi immersion itinerary, estimate the starting budget and download a proposal PDF." };
export default function InstitutionsPage() {
  return <><PageHeader label="Delhi Immersion Planner" title="Plan a Delhi cohort." copy="Build an illustrative itinerary and estimate the starting cost." tone="glacier" /><Institutions /></>;
}
