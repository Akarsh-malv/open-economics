import { ImpactReports } from "@/components/redesign/impact-reports";
import { buildPublicMetadata } from "@/lib/seo";
import "@/styles/impact-reports.css";
export const metadata = buildPublicMetadata({
  title: "Quarterly impact reports",
  description:
    "Explore The Open Economics Project's quarterly impact reports, from Q4 2024 through Q3 2026.",
  path: "/impact/reports",
});
export default function Page() {
  return <ImpactReports />;
}
