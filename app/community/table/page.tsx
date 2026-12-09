import { Table } from "../../../components/table";
import { PageHeader } from "../../../components/primitives";
export const metadata = { title: "Table Mode", description: "A mobile-friendly facilitator for timed group discussions with local summaries." };
export default function TablePage() {
  return <><PageHeader label="Community / Table Mode" title="Make room for a turn." copy="Run a discussion with one device, timed turns and prompts you can use offline after your first visit." tone="butter" /><Table /></>;
}
