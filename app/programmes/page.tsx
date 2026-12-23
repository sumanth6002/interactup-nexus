import { Directory } from "../../components/directory";
import { DistrictPlate, EditorialHero, JumpAction } from "../../components/editorial";
import { Action } from "../../components/primitives";
export const metadata = { title: "Programmes", description: "Explore InteractUp’s published initiatives and find one that fits your interests." };
export default function Programmes() {
  return <div className="programme-directory">
    <EditorialHero category="Programme Library" title="Find a" accent="programme."
      lead="Find a way to practise a skill, meet peers or work on a live project."
      plate={<DistrictPlate scene="library" caption="Programme Library · District illustration" eager />}>
      <div className="actions"><JumpAction href="#programme-directory">Browse programmes</JumpAction><Action href="/pathways/" kind="outline">Compare programmes</Action></div>
    </EditorialHero>
    <div id="programme-directory"><Directory /></div>
  </div>;
}
