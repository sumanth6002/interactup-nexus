import { Campaign } from "../../../components/campaign";
import { PageHeader } from "../../../components/primitives";
export const metadata = { title: "AdMack Creative Studio", description: "Make an advertising campaign and export its original poster artwork." };
export default function CampaignPage() {
  return <><PageHeader label="AdMack · Practice studio" title="Design a campaign." copy="Turn a practice brief into a poster you can download." tone="butter" /><Campaign /></>;
}
