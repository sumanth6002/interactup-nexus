import { Market } from "../../../components/market";
import { PageHeader } from "../../../components/primitives";
export const metadata = { title: "Market Challenge", description: "Make pricing and inventory decisions in a three-round digital trading simulation." };
export default function MarketPage() {
  return <><PageHeader label="Experience Lab / Market Challenge" title="Trade the market." copy="Spend fictional credits, negotiate a better deal and discover what customers will pay. An independent digital preview inspired by InteractUp’s Delhi immersion." tone="butter" /><Market /></>;
}
