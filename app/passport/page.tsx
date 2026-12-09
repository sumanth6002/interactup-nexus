import { Passport } from "../../components/passport";
import { PageHeader } from "../../components/primitives";
export const metadata = { title: "Growth Passport", description: "Find your saved programmes, drafts and local practice history in one place." };
export default function PassportPage() {
  return <><PageHeader label="Growth Passport" title="Keep track of what you try." copy="Revisit your practice, pick up an opportunity you saved and choose what to work on next." tone="cherry" /><Passport /></>;
}
