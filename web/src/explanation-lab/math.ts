export type V3 = [number, number, number];
export type Piece = 'base' | 'width' | 'height' | 'corner';
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const n = (v: number, d = 2) => Number(v.toFixed(d)).toString();
export const fixed = (v: number, d = 2) => v.toFixed(d);
export const cross = (u: V3, v: V3): V3 => [
  u[1] * v[2] - u[2] * v[1],
  u[2] * v[0] - u[0] * v[2],
  u[0] * v[1] - u[1] * v[0],
];
export const dot = (u: V3, v: V3) => u.reduce((s, x, i) => s + x * v[i], 0);
export const world = ([x, y, z]: V3): V3 => [x, z, -y];
export function rectangle(p = 3, q = 2, dp = 0.1, dq = 0.2) {
  return {
    p,
    q,
    dp,
    dq,
    base: p * q,
    width: q * dp,
    height: p * dq,
    corner: dp * dq,
    added: q * dp + p * dq + dp * dq,
    total: (p + dp) * (q + dq),
  };
}
export const product = (h: number, x = 1, k = 2) => rectangle(x + 2, 2 * x, h, k * h);
export const hill = (x: number, y: number) => 100 + 0.6 * x + 0.3 * y + 0.05 * x * x - 0.04 * x * y;
export const hillSlope = (x: number, y: number, axis: 'east' | 'north') =>
  axis === 'east' ? 0.6 + 0.1 * x - 0.04 * y : 0.3 - 0.04 * x;
export const u: V3 = [2, 0, 0];
export const vector = (tilt: number, shear = 0.5, height = 1.5): V3 => [
  shear,
  height * Math.cos(tilt),
  height * Math.sin(tilt),
];
export const distance = (x: number, y: number) => Math.hypot(x, y);
export type SourceId =
  | 'x'
  | 'h'
  | 'p'
  | 'q'
  | 'dp'
  | 'dq'
  | 'base'
  | 'width'
  | 'height'
  | 'corner'
  | 'added'
  | 'new'
  | 'rate';
export interface TraceNode {
  id: SourceId;
  label: string;
  value: number;
  unit: string;
  parents: SourceId[];
  operation: string;
  reason: string;
  piece?: Piece;
}
export function sources(x: number, h: number): Record<SourceId, TraceNode> {
  const a = product(h, x);
  return {
    x: {
      id: 'x',
      label: 'Starting input',
      value: x,
      unit: 'cm',
      parents: [],
      operation: 'You choose this length.',
      reason: 'Both side-length functions receive this same input.',
    },
    h: {
      id: 'h',
      label: 'Input increase',
      value: h,
      unit: 'cm',
      parents: [],
      operation: 'You choose this nudge.',
      reason: 'This is the increase in the common input, not an area.',
    },
    p: {
      id: 'p',
      label: 'Original width',
      value: a.p,
      unit: 'cm',
      parents: ['x'],
      operation: `${n(x)} + 2`,
      reason: 'The width follows p(x) = x + 2 cm.',
    },
    q: {
      id: 'q',
      label: 'Original height',
      value: a.q,
      unit: 'cm',
      parents: ['x'],
      operation: `2 × ${n(x)}`,
      reason: 'The height follows q(x) = 2x.',
    },
    dp: {
      id: 'dp',
      label: 'Width increase',
      value: a.dp,
      unit: 'cm',
      parents: ['h'],
      operation: `1 × ${n(h)}`,
      reason: 'Adding h to x adds exactly h to p(x).',
    },
    dq: {
      id: 'dq',
      label: 'Height increase',
      value: a.dq,
      unit: 'cm',
      parents: ['h'],
      operation: `2 × ${n(h)}`,
      reason: 'Adding h to x adds 2h to q(x).',
    },
    base: {
      id: 'base',
      label: 'Original area',
      value: a.base,
      unit: 'cm²',
      parents: ['p', 'q'],
      operation: `${n(a.p)} × ${n(a.q)}`,
      reason: 'Multiply the two original side lengths.',
      piece: 'base',
    },
    width: {
      id: 'width',
      label: 'Width strip',
      value: a.width,
      unit: 'cm²',
      parents: ['q', 'dp'],
      operation: `${n(a.q)} × ${n(a.dp)}`,
      reason: 'The teal strip has the original height and only the added width.',
      piece: 'width',
    },
    height: {
      id: 'height',
      label: 'Height strip',
      value: a.height,
      unit: 'cm²',
      parents: ['p', 'dq'],
      operation: `${n(a.p)} × ${n(a.dq)}`,
      reason: 'The amber strip has the original width and only the added height.',
      piece: 'height',
    },
    corner: {
      id: 'corner',
      label: 'Corner',
      value: a.corner,
      unit: 'cm²',
      parents: ['dp', 'dq'],
      operation: `${n(a.dp)} × ${n(a.dq)}`,
      reason: 'Both dimensions of the pink piece are new.',
      piece: 'corner',
    },
    added: {
      id: 'added',
      label: 'Added area',
      value: a.added,
      unit: 'cm²',
      parents: ['width', 'height', 'corner'],
      operation: `${n(a.width, 4)} + ${n(a.height, 4)} + ${n(a.corner, 4)}`,
      reason: 'Count the three new pieces, each exactly once.',
    },
    new: {
      id: 'new',
      label: 'New total area',
      value: a.total,
      unit: 'cm²',
      parents: ['base', 'added'],
      operation: `${n(a.base, 4)} + ${n(a.added, 4)}`,
      reason: 'The new rectangle includes the old rectangle and all three additions.',
    },
    rate: {
      id: 'rate',
      label: 'Area change per input change',
      value: a.added / h,
      unit: 'cm²/cm',
      parents: ['added', 'h'],
      operation: `${n(a.added, 4)} ÷ ${n(h)}`,
      reason: 'Divide the added area by the input increase. The old area is excluded.',
    },
  };
}
export function numeric(text: string) {
  if (!text.trim()) return null;
  const v = Number(text);
  return Number.isFinite(v) ? v : null;
}
export function close(text: string, value: number) {
  const v = numeric(text);
  return v !== null && Math.abs(v - value) < 0.0001;
}
export function describeNormal(v: V3, reverse = false) {
  const raw = cross(u, v),
    normal = raw.map((x) => (reverse ? -x : x)) as V3,
    area = Math.hypot(...normal);
  return {
    normal,
    area,
    zero: area < 1e-8,
    orientation: normal[2] < 0 ? 'below' : 'above',
    perpendicular: Math.abs(dot(u, normal)) < 1e-9 && Math.abs(dot(v, normal)) < 1e-9,
  };
}
