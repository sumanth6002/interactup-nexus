import { Market } from "../../../components/market";
import { PageHeader } from "../../../components/primitives";
export const metadata = { title: "Market Challenge", description: "Make pricing and inventory decisions in a three-round digital trading simulation." };
export default function MarketPage() {
  return <><PageHeader label="Market Challenge · Digital simulation" title="Trade the market." copy="Use fictional credits to stock, price and promote your stall over three rounds." tone="butter" /><Market /></>;
}
