import {
  type CurveStyle,
  round1,
  type SceneCurve,
  type SegmentedControl,
  type SliderControl,
  type XY,
} from "../engine";

export function slider(
  id: string,
  label: string,
  min: number,
  max: number,
  defaultValue: number,
  step = 1,
  unit?: string,
): SliderControl {
  return { kind: "slider", id, label, min, max, step, defaultValue, unit };
}

export function choices(
  id: string,
  label: string,
  defaultValue: string,
  options: [value: string, label: string][],
): SegmentedControl {
  return {
    kind: "segmented",
    id,
    label,
    defaultValue,
    options: options.map(([value, label]) => ({ value, label })),
  };
}

export function curve(
  id: string,
  label: string,
  points: XY[],
  style: CurveStyle = "primary",
): SceneCurve {
  return { id, label, points, style };
}

export function segment(x0: number, y0: number, x1: number, y1: number): XY[] {
  return [
    { x: x0, y: y0 },
    { x: x1, y: y1 },
  ];
}

export function readouts(entries: [string, string | number][]) {
  return entries.map(([label, value]) => ({
    label,
    value: typeof value === "number" ? round1(value) : value,
  }));
}
