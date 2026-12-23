import { Table } from "../../../components/table";
import { PageHeader } from "../../../components/primitives";
export const metadata = { title: "Table Mode", description: "A mobile-friendly facilitator for timed group discussions with local summaries." };
export default function TablePage() {
  return <><PageHeader label="Table Mode" title="Host a discussion." copy="Share one device, use timed turns and save your group’s notes." tone="butter" /><Table /></>;
}
