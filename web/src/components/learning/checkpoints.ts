export const toolIds = [
  'derivation',
  'product',
  'cross',
  'inverse',
  'surface',
  'sketch',
  'secant',
  'microscope',
  'counterexamples',
  'pendulum',
  'harmonics',
] as const;
export type ToolId = (typeof toolIds)[number];
type Validator = (value: unknown) => boolean;
const number =
  (lo: number, hi: number): Validator =>
  (v) =>
    typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;
const oneOf =
  (...values: unknown[]): Validator =>
  (v) =>
    values.includes(v);
const array =
  (size: number, valid: Validator): Validator =>
  (v) =>
    Array.isArray(v) && v.length === size && v.every(valid);
const camera = {
  view: oneOf('orbit', 'top', 'front', 'side'),
  projection: oneOf('perspective', 'parallel'),
};
const schemas: Record<ToolId, Record<string, Validator>> = {
  derivation: { x: number(1, 2.5), h: number(0.2, 1), timeline: number(0, 1) },
  product: { h: number(0.01, 1) },
  cross: {
    tilt: number(-0.4, 1.8),
    lean: number(0, 1.3),
    height: number(0, 2),
    reverse: oneOf(true, false),
    ...camera,
  },
  inverse: {
    v: (v) =>
      Array.isArray(v) &&
      v.length === 3 &&
      number(-0.8, 1.4)(v[0]) &&
      number(0.2, 2.6)(v[1]) &&
      number(-0.5, 2)(v[2]),
    ...camera,
  },
  surface: { x: number(-2, 2), y: number(-2, 2), ...camera },
  secant: {
    a: number(0.25, 2),
    h: number(0.02, 0.9),
    placed: oneOf(true, false),
    second: oneOf(true, false),
    connected: oneOf(true, false),
    ratio: oneOf('rise', 'run'),
  },
  sketch: {
    sketch: array(81, (v) => v === null || number(-2, 4)(v)),
    show: oneOf(true, false),
    cursor: number(-2, 2),
  },
  microscope: {
    kind: oneOf('sin', 'square', 'corner'),
    depth: number(0, 4),
    anchor: number(-0.8, 1.2),
  },
  counterexamples: { kind: oneOf('square', 'corner', 'vertical'), depth: number(0, 4) },
  pendulum: {
    length: number(0.5, 2.5),
    angle: number(5, 120),
    timeline: number(0, 1),
    csv: (v) =>
      typeof v === 'string' && new TextEncoder().encode(JSON.stringify(v)).length <= 30000,
    analyzed: oneOf(true, false),
  },
  harmonics: {
    amps: array(3, number(0, 1.3)),
    muted: array(3, oneOf(true, false)),
    timeline: number(0, 1),
  },
};
export interface LearningCheckpoint {
  version: 1;
  active?: string;
  tools: Partial<Record<ToolId, Record<string, unknown>>>;
  answers: Partial<Record<ToolId, number>>;
  frames?: Record<string, number>;
}
const record = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v);
export function restoreLearning(raw: unknown): LearningCheckpoint {
  const next: LearningCheckpoint = { version: 1, tools: {}, answers: {} };
  if (!record(raw) || raw.version !== 1) return next;
  if (record(raw.frames)) {
    const frames = Object.fromEntries(
      Object.entries(raw.frames)
        .filter(
          ([key, v]) =>
            /^[a-zA-Z0-9:_-]{1,100}$/.test(key) &&
            !['__proto__', 'constructor', 'prototype'].includes(key) &&
            typeof v === 'number' &&
            Number.isInteger(v) &&
            v >= 0 &&
            v < 100,
        )
        .slice(0, 100),
    );
    if (Object.keys(frames).length) next.frames = frames as Record<string, number>;
  }
  if (
    typeof raw.active === 'string' &&
    (raw.active === 'reading' || raw.active === 'article' || toolIds.includes(raw.active as ToolId))
  )
    next.active = raw.active;
  for (const id of toolIds) {
    const value = record(raw.tools) ? raw.tools[id] : null;
    if (record(value))
      next.tools[id] = Object.fromEntries(
        Object.entries(value).filter(
          ([key, v]) => Object.hasOwn(schemas[id], key) && schemas[id][key](v),
        ),
      );
    const answer = record(raw.answers) ? raw.answers[id] : null;
    if (typeof answer === 'number' && Number.isInteger(answer) && answer >= 0 && answer < 3)
      next.answers[id] = answer;
  }
  return next;
}
