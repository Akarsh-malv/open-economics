"use client";

import Link from "next/link";
import { useState } from "react";
import { getGraphDefinition } from "@/lib/graphs";
import {
  defaultControlValues,
  type GraphDefinition,
} from "@/lib/graphs/engine";
import { cn } from "@/lib/ui";
import { GraphControls } from "./graph-controls";
import styles from "./graph-lab.module.css";
import { GraphStage } from "./graph-stage";

export function LessonGraph({ graphId }: { graphId: string }) {
  const definition = getGraphDefinition(graphId);
  return definition ? (
    <InteractiveLessonGraph key={graphId} definition={definition} />
  ) : null;
}

function InteractiveLessonGraph({
  definition,
}: {
  definition: GraphDefinition;
}) {
  const [values, setValues] = useState(() => defaultControlValues(definition));
  const computed = definition.compute?.(values) ?? null;

  return (
    <section
      className={cn(styles.container, styles.lessonGraph)}
      aria-label={`Interactive graph: ${definition.title}`}
    >
      <header className={styles.lessonGraphHead}>
        <h3>{definition.title}</h3>
        <Link href={`/graphs/${definition.id}`} className="text-link">
          Open in Graph Lab
        </Link>
      </header>
      <div className={styles.workArea}>
        <div className={styles.diagram} data-graph-diagram>
          <GraphStage
            definition={definition}
            values={values}
            computed={computed}
          />
        </div>
        <div className={styles.controls}>
          <GraphControls
            graphId={definition.id}
            controls={definition.controls}
            presets={definition.presets}
            values={values}
            onChange={(id, value) =>
              setValues((current) => ({ ...current, [id]: value }))
            }
            onApplyPreset={(preset) =>
              setValues((current) => ({ ...current, ...preset.values }))
            }
            onReset={() => setValues(defaultControlValues(definition))}
          />
        </div>
      </div>
    </section>
  );
}
