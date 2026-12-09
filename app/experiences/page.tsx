import { ArrowUpRight } from "lucide-react";
import { PageHeader, Ribbon } from "../../components/primitives";
import { labs } from "../../data/programmes";
export const metadata = { title: "Experience Lab", description: "Practise speaking, play a trading simulation, rehearse a pitch or design an original campaign." };
export default function Experiences() {
  return <><PageHeader label="Experience Lab" title="Learn by doing." copy="Four practice spaces for the skills you can take to a stage, a market or a team." tone="ink" /><div className="wrap content">{labs.map((lab) =>
    <a className={"lab-entry tone-" + lab.color} key={lab.id} href={"/experiences/" + lab.id + "/"}><Ribbon /><div><span className="emphasis">{lab.descriptor}</span><h2>{lab.name}</h2><p>{lab.text}</p></div><ArrowUpRight aria-hidden /></a>
  )}</div></>;
}
