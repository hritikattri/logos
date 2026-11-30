export const variants = ['square', 'cube', 'root', 'reciprocal', 'sine'] as const;
export type Variant = (typeof variants)[number];
export const titles: Record<Variant, string> = {
  square: 'A growing square',
  cube: 'A growing cube',
  root: 'The square, reversed',
  reciprocal: 'A constant area',
  sine: 'Around the circle',
};
export const formulas: Record<Variant, string> = {
  square: 'x^2',
  cube: 'x^3',
  root: '\\sqrt{x}',
  reciprocal: '\\frac{1}{x}',
  sine: '\\sin x',
};
export const limits: Record<Variant, string> = {
  square: '2x',
  cube: '3x^2',
  root: '\\frac{1}{2\\sqrt{x}}',
  reciprocal: '-\\frac{1}{x^2}',
  sine: '\\cos x',
};
const bounds: Record<Variant, [number, number, number]> = {
  square: [0.6, 3, 2],
  cube: [0.8, 2.8, 1.8],
  root: [0.4, 5, 2],
  reciprocal: [0.65, 3.2, 1.4],
  sine: [-2.7, 2.7, 0.65],
};
export interface PartState {
  x: number;
  slider: number;
  stage: number;
  exploded: boolean;
  answer: number | null;
  correct: boolean;
  viewedLimit: boolean;
}
export interface Checkpoint {
  version: 1;
  active: Variant;
  parts: Record<Variant, PartState>;
}
export function initialCheckpoint(): Checkpoint {
  const parts = Object.fromEntries(
    variants.map((id) => [
      id,
      {
        x: bounds[id][2],
        slider: 0,
        stage: 0,
        exploded: id === 'cube',
        answer: null,
        correct: false,
        viewedLimit: false,
      },
    ]),
  ) as Record<Variant, PartState>;
  return { version: 1, active: 'square', parts };
}
export function restoreCheckpoint(raw: unknown): Checkpoint {
  const fallback = initialCheckpoint();
  if (!raw || typeof raw !== 'object') return fallback;
  const data = raw as Record<string, unknown>;
  if (
    data.version !== 1 ||
    !variants.includes(data.active as Variant) ||
    !data.parts ||
    typeof data.parts !== 'object'
  )
    return fallback;
  for (const id of variants) {
    const value = (data.parts as Record<string, unknown>)[id];
    if (!value || typeof value !== 'object') continue;
    const part = value as Record<string, unknown>;
    const number = (key: string, min: number, max: number, defaultValue: number) =>
      typeof part[key] === 'number' && Number.isFinite(part[key])
        ? Math.min(max, Math.max(min, part[key] as number))
        : defaultValue;
    const answer =
      part.answer === null
        ? null
        : Number.isInteger(part.answer) && Number(part.answer) >= 0 && Number(part.answer) <= 2
          ? Number(part.answer)
          : null;
    fallback.parts[id] = {
      x: number('x', bounds[id][0], bounds[id][1], bounds[id][2]),
      slider: number('slider', 0, 1000, 0),
      stage: Math.floor(number('stage', 0, 3, 0)),
      exploded: part.exploded === true,
      answer,
      correct: part.correct === true,
      viewedLimit: part.viewedLimit === true,
    };
  }
  fallback.active = data.active as Variant;
  return fallback;
}
export function inputChange(id: Variant, slider: number) {
  return (id === 'root' ? 0.7 : 0.65) * 10 ** ((-3 * slider) / 1000);
}
export function model(id: Variant, x: number, h: number) {
  if (id === 'square') return { delta: 2 * x * h + h * h, rate: 2 * x + h, limit: 2 * x };
  if (id === 'cube')
    return {
      delta: 3 * x * x * h + 3 * x * h * h + h * h * h,
      rate: 3 * x * x + 3 * x * h + h * h,
      limit: 3 * x * x,
    };
  if (id === 'root') {
    const s = Math.sqrt(x),
      t = Math.sqrt(x + h);
    return { s, t, k: h / (s + t), delta: h / (s + t), rate: 1 / (s + t), limit: 1 / (2 * s) };
  }
  if (id === 'reciprocal')
    return {
      y: 1 / x,
      z: 1 / (x + h),
      delta: -h / (x * (x + h)),
      rate: -1 / (x * (x + h)),
      limit: -1 / (x * x),
    };
  const chord = 2 * Math.sin(h / 2);
  return {
    chord: Math.abs(chord),
    mid: x + h / 2,
    delta: chord * Math.cos(x + h / 2),
    rate: (Math.sin(h / 2) / (h / 2)) * Math.cos(x + h / 2),
    limit: Math.cos(x),
  };
}
export function fmt(n: number, digits = 5): string {
  return Math.abs(n) < 1e-10 ? '0' : Number(n.toFixed(digits)).toString();
}
export function explored(checkpoint: Checkpoint) {
  return variants.filter((id) => checkpoint.parts[id].correct && checkpoint.parts[id].viewedLimit)
    .length;
}
