import { Action, PageHeader } from "../components/primitives";
export default function NotFound() {
  return <PageHeader label="Page unavailable" title="Off the map." copy="Find your way back to the programmes and practice spaces."><Action href="/">Back home</Action></PageHeader>;
}
