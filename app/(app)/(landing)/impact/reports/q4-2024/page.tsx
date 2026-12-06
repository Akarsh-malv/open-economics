import { ImpactReports } from "@/components/redesign/impact-reports";
import { buildPublicMetadata } from "@/lib/seo";
import "@/styles/impact-reports.css";
export const metadata = buildPublicMetadata({
  title: "Q4 2024 Impact report",
  description:
    "From concept to launch: The Open Economics Project's founding quarter.",
  path: "/impact/reports/q4-2024",
});
export default function Page() {
  return <ImpactReports report />;
}
