import { Action, PageHeader } from "../../components/primitives";
export const metadata = { title: "Offline", robots: "noindex, nofollow" };
export default function Offline() {
  return <PageHeader label="Offline" title="Keep practising." copy="This page needs a connection. Use your saved opportunities, open a cached workspace or try again when you’re online." tone="butter"><div className="actions"><Action href="/passport/">Growth Passport</Action><Action href="/community/table/" kind="outline">Table Mode</Action></div></PageHeader>;
}
