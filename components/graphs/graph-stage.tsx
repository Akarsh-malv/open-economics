import { useId } from "react";
import type {
  ComputedGraph,
  ControlValues,
  GraphDefinition,
} from "@/lib/graphs/engine";
import { cn } from "@/lib/ui";
import { CustomDiagram } from "./custom-diagrams";
import { GraphCanvas } from "./graph-canvas";
import styles from "./graph-lab.module.css";

export function GraphStage({
  definition,
  values,
  computed,
  showLabels = true,
  showEquilibrium = true,
  showRegions = true,
}: {
  definition: GraphDefinition;
  values: ControlValues;
  computed: ComputedGraph | null;
  showLabels?: boolean;
  showEquilibrium?: boolean;
  showRegions?: boolean;
}) {
  const instanceId = useId();
  return (
    <>
      <div className={styles.stage}>
        <div className={styles.stageHead}>
          <span className={styles.statusDot} aria-hidden="true" />
          Interactive model
          <span className={styles.stageHint}>
            Adjust the controls to explore
          </span>
        </div>
        {computed ? (
          <div
            className={cn(
              styles.scenes,
              computed.scenes.length > 1 && styles.paired,
            )}
          >
            {computed.scenes.map((scene, index) => (
              <div
                key={scene.caption ?? `scene-${index}`}
                className={styles.scene}
              >
                <GraphCanvas
                  scene={scene}
                  graphId={`${instanceId}-${index}`}
                  showLabels={showLabels}
                  showEquilibrium={showEquilibrium}
                  showRegions={showRegions}
                />
              </div>
            ))}
          </div>
        ) : definition.custom ? (
          <div data-graph-custom className={styles.custom}>
            <CustomDiagram kind={definition.custom} values={values} />
          </div>
        ) : null}
        {computed?.readouts && computed.readouts.length > 0 && (
          <div className={styles.telemetry} aria-live="polite">
            {computed.readouts.map((readout) => (
              <span key={readout.label}>
                {readout.label}: <strong>{readout.value}</strong>
              </span>
            ))}
          </div>
        )}
      </div>
      {computed && (
        <div className={styles.explanation}>
          <h3>What changed?</h3>
          <p>{computed.explanation}</p>
        </div>
      )}
    </>
  );
}
