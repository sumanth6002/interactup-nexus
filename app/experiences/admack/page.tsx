import { Campaign } from "../../../components/campaign";
import { PageHeader } from "../../../components/primitives";
export const metadata = { title: "AdMack Creative Studio", description: "Make an advertising campaign and export its original poster artwork." };
export default function CampaignPage() {
  return <><PageHeader label="Experience Lab / AdMack Creative Studio" title="Give ideas a look." copy="Find a position, write a headline and compose a downloadable poster. An independent preview inspired by InteractUp’s AdMack format." tone="butter" /><Campaign /></>;
}
