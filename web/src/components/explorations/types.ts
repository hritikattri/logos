export type LabKind =
  | 'linear'
  | 'space'
  | 'dot'
  | 'cross'
  | 'polynomial'
  | 'flow'
  | 'heat'
  | 'fourier'
  | 'laplace'
  | 'bayes'
  | 'distribution'
  | 'convolution'
  | 'markov'
  | 'entropy'
  | 'horizon'
  | 'electricity'
  | 'synchronization'
  | 'quantum'
  | 'clocks'
  | 'action';
export interface LabControl {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  initial: number;
}
export interface LabSpec {
  context?: string;
  kind: LabKind;
  mode: string;
  title: string;
  instructions: string;
  caption: string;
  controls: LabControl[];
}
export type LabValues = Record<string, number>;
export type Point = [number, number];
export interface Curve {
  points: Point[];
  label: string;
  color?: string;
  dash?: boolean;
  fill?: boolean;
}
export interface LabResult {
  x: Point;
  y: Point;
  xLabel: string;
  yLabel: string;
  curves: Curve[];
  arrows?: { from: Point; to: Point; label: string; color?: string }[];
  polygons?: { points: Point[]; label: string; color?: string }[];
  dots?: { point: Point; label: string; color?: string }[];
  readouts: {
    label: string;
    value: string;
    calculation?: { formula: string; explanation: string };
  }[];
  explanation: string;
}
export function restoreLab(raw: unknown, spec: LabSpec): LabValues {
  const obj =
    raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  return Object.fromEntries(
    spec.controls.map((c) => {
      const n = obj[c.key];
      return [
        c.key,
        typeof n === 'number' && Number.isFinite(n)
          ? Math.min(c.max, Math.max(c.min, c.min + Math.round((n - c.min) / c.step) * c.step))
          : c.initial,
      ];
    }),
  );
}
