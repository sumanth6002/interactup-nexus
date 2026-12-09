import { Suspense } from "react";
import { Institutions } from "../../components/institutions";
import { PageHeader } from "../../components/primitives";
export const metadata = { title: "Institution Studio", description: "Configure a Delhi immersion itinerary, estimate the starting budget and download a proposal PDF." };
export default function InstitutionsPage() {
  return <><PageHeader label="Institutional Digital Twin" title="Plan a cohort experience." copy="Assemble a working itinerary for New Delhi and calculate the starting investment using InteractUp’s published rate." tone="glacier" /><Suspense fallback={<div className="wrap content">Opening the studio…</div>}><Institutions /></Suspense></>;
}
