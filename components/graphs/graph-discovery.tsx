"use client";

import { ArrowUpRight, Search } from "lucide-react";
import Link from "next/link";
import { memo, useId, useState } from "react";
import { allGraphDefinitions, matchesGraphSearch } from "@/lib/graphs";
import {
  defaultControlValues,
  type GraphDefinition,
} from "@/lib/graphs/engine";
import { CustomDiagram } from "./custom-diagrams";
import { GraphCanvas } from "./graph-canvas";
import styles from "./graph-discovery.module.css";

export function GraphDiscovery() {
  const [search, setSearch] = useState("");
  const searching = search.trim().length > 0;
  const results = allGraphDefinitions.filter((graph) =>
    matchesGraphSearch(graph, search),
  );
  const count = results.length;

  return (
    <div className={styles.discovery}>
      <section className={styles.hero} aria-labelledby="graph-lab-title">
        <div className={styles.center}>
          <h1 id="graph-lab-title">Graph Lab</h1>
          <p>Search interactive economics graphs by name or topic.</p>
          <label className={styles.search}>
            <Search size={22} strokeWidth={1.75} aria-hidden="true" />
            <input
              type="search"
              aria-label="Search graphs"
              placeholder="Try supply and demand or Lorenz curve"
              value={search}
              onChange={(event) => setSearch(event.currentTarget.value)}
            />
          </label>
        </div>
      </section>

      <section className={styles.gallery} aria-label="Graph gallery">
        <div className={styles.galleryHeader}>
          <h2>{searching ? "Search results" : "All graphs"}</h2>
          <p role="status">
            {count} {count === 1 ? "graph" : "graphs"}
          </p>
        </div>
        {count > 0 ? (
          <ul className={styles.grid}>
            {results.map((graph) => (
              <li key={graph.id}>
                <GraphCard graph={graph} />
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.empty}>No graphs match “{search.trim()}”.</p>
        )}
      </section>
    </div>
  );
}

const GraphCard = memo(function GraphCard({
  graph,
}: {
  graph: GraphDefinition;
}) {
  const id = useId();
  const values = defaultControlValues(graph);
  const scene = graph.compute?.(values).scenes[0];

  return (
    <Link className={styles.card} href={`/graphs/${graph.id}`} prefetch={false}>
      <div className={styles.preview} aria-hidden="true" data-graph-preview>
        {scene ? (
          <GraphCanvas
            scene={scene}
            graphId={id}
            showLabels={false}
            preview
            className={scene.diagram ? styles.diagram : styles.plot}
          />
        ) : graph.custom ? (
          <div className={styles.custom}>
            <CustomDiagram kind={graph.custom} values={values} />
          </div>
        ) : null}
      </div>
      <div className={styles.cardLabel}>
        <span>{graph.title}</span>
        <ArrowUpRight size={16} aria-hidden="true" />
      </div>
    </Link>
  );
});
