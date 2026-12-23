import { Passport } from "../../components/passport";
import { PageHeader } from "../../components/primitives";
export const metadata = { title: "Growth Passport", description: "Find your saved programmes, drafts and local practice history in one place." };
export default function PassportPage() {
  return <><PageHeader label="Growth Passport" title="Pick up where you left off." copy="Find your practice history, drafts and saved programmes." tone="cherry" /><Passport /></>;
}
