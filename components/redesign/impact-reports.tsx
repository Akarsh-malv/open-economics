"use client";
import { type MouseEvent, useState } from "react";
import archive from "@/lib/redesign/impact-reports/archive.json";
import foundingReport from "@/lib/redesign/impact-reports/q4-2024.json";
import { DesignContent } from "./public-page";

export function ImpactReports({ report = false }: { report?: boolean }) {
  const [year, setYear] = useState("all");
  function filter(event: MouseEvent<HTMLDivElement>) {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLButtonElement>(
      "button[data-filter]",
    );
    if (!button) return;
    setYear(button.dataset.filter ?? "all");
    event.currentTarget
      .querySelectorAll("button[data-filter]")
      .forEach((item) => {
        item.setAttribute("aria-pressed", String(item === button));
      });
  }
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Delegates native button clicks, including keyboard activation.
    // biome-ignore lint/a11y/useKeyWithClickEvents: Native buttons provide keyboard activation.
    <div className="impact-reports" data-year-filter={year} onClick={filter}>
      <DesignContent nodes={report ? foundingReport : archive} />
    </div>
  );
}
