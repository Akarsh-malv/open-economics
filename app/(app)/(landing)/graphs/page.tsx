import { GraphDiscovery } from "@/components/graphs/graph-discovery";
import { buildPublicMetadata } from "@/lib/seo";

export const metadata = buildPublicMetadata({
  title: "Interactive Graphs",
  description:
    "Explore interactive models for AP, IB, and Cambridge economics. Shift curves, adjust policy, and see how outcomes change.",
  path: "/graphs",
});

export default function GraphsPage() {
  return <GraphDiscovery />;
}
