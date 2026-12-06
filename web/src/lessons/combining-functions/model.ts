export const rules = ['sum', 'product', 'chain'] as const;
export type Rule = (typeof rules)[number];
export const names: Record<Rule, string> = {
  sum: 'Adding',
  product: 'Multiplying',
  chain: 'Composing',
};
export const bounds: Record<Rule, [number, number]> = {
  sum: [-2, 3],
  product: [0.35, 2],
  chain: [-1.8, 1.8],
};
export const stageTitles = {
  sum: [
    'Can two changes cancel?',
    'Add the signed changes',
    'Use the same input step',
    'Add the slopes',
  ],
  product: [
    'Move the edges',
    'Measure the strips and corner',
    'Divide the added area by the step',
    'Keep the two strip rates',
  ],
  chain: [
    'Trace the input through sine',
    'Measure the angle change',
    'Convert between the two rates',
    'Evaluate both slopes',
  ],
} as const;
export interface Experiment {
  x: number;
  slider: number;
  stage: number;
  coefficient: number;
  frozen: boolean;
  perUnit: boolean;
  answer: number | null;
  solved: boolean;
  visitedLimit: boolean;
}
export interface Checkpoint {
  version: 1;
  active: Rule;
  experiments: Record<Rule, Experiment>;
  practiceOpen: boolean;
  practice: (number | null)[];
}
export const correctAnswers: Record<Rule, number> = { sum: 1, product: 1, chain: 0 };
export const practiceCorrect = [2, 0, 1];
export function initialCheckpoint(): Checkpoint {
  const experiment = (x: number): Experiment => ({
    x,
    slider: 0,
    stage: 0,
    coefficient: -3,
    frozen: false,
    perUnit: false,
    answer: null,
    solved: false,
    visitedLimit: false,
  });
  return {
    version: 1,
    active: 'sum',
    experiments: { sum: experiment(1.5), product: experiment(1), chain: experiment(1.1) },
    practiceOpen: false,
    practice: [null, null, null],
  };
}
const object = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);
function number(value: unknown, min: number, max: number, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.min(max, Math.max(min, value))
    : fallback;
}
function answer(value: unknown): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 2
    ? value
    : null;
}
export function restoreCheckpoint(raw: unknown): Checkpoint {
  const result = initialCheckpoint();
  if (
    !object(raw) ||
    raw.version !== 1 ||
    !rules.includes(raw.active as Rule) ||
    !object(raw.experiments)
  )
    return result;
  result.active = raw.active as Rule;
  for (const rule of rules) {
    const saved = raw.experiments[rule];
    if (!object(saved)) continue;
    const defaults = result.experiments[rule];
    result.experiments[rule] = {
      x: number(saved.x, ...bounds[rule], defaults.x),
      slider: number(saved.slider, 0, 1000, 0),
      stage: Math.floor(number(saved.stage, 0, 3, 0)),
      coefficient: number(saved.coefficient, -4, 4, -3),
      frozen: saved.frozen === true,
      perUnit: saved.perUnit === true,
      answer: answer(saved.answer),
      solved: saved.solved === true,
      visitedLimit: saved.visitedLimit === true,
    };
  }
  result.practiceOpen = raw.practiceOpen === true;
  const practice = raw.practice;
  if (Array.isArray(practice)) result.practice = [0, 1, 2].map((i) => answer(practice[i]));
  return result;
}
export function inputChange(slider: number) {
  return 0.4 * 10 ** ((-3 * slider) / 1000);
}
export function fmt(value: number, digits = 5) {
  return Math.abs(value) < 1e-11 ? '0' : Number(value.toFixed(digits)).toString();
}
export function sumModel(x: number, h: number, k: number) {
  const p = x * x,
    q = k * x,
    dp = h * (2 * x + h),
    dq = k * h;
  return {
    p,
    q,
    dp,
    dq,
    delta: dp + dq,
    rate: 2 * x + h + k,
    derivative: 2 * x + k,
    pRate: 2 * x + h,
    qRate: k,
  };
}
export function productModel(x: number, h: number, frozen = false) {
  const p = x * x + 1,
    q = frozen ? 3 : 2 * x + 1,
    dp = h * (2 * x + h),
    dq = frozen ? 0 : 2 * h;
  const widthTerm = q * dp,
    heightTerm = p * dq,
    corner = dp * dq;
  return {
    p,
    q,
    dp,
    dq,
    widthTerm,
    heightTerm,
    corner,
    delta: widthTerm + heightTerm + corner,
    rate: q * (2 * x + h) + p * (frozen ? 0 : 2) + (2 * x + h) * dq,
    derivative: q * 2 * x + p * (frozen ? 0 : 2),
  };
}
// Stable near zero; unlike subtracting close sine values this preserves tiny changes.
function sinc(z: number) {
  return Math.abs(z) < 1e-4 ? 1 - (z * z) / 6 + z ** 4 / 120 : Math.sin(z) / z;
}
export function chainModel(x: number, h: number) {
  const u = x * x,
    du = h * (2 * x + h),
    y = Math.sin(u),
    innerRate = 2 * x + h;
  const outerExtension = sinc(du / 2) * Math.cos(u + du / 2);
  return {
    u,
    du,
    y,
    delta: du * outerExtension,
    innerRate,
    outerRate: du === 0 ? null : outerExtension,
    rate: innerRate * outerExtension,
    derivative: 2 * x * Math.cos(u),
  };
}
export function evaluate(rule: Rule, experiment: Experiment, h = inputChange(experiment.slider)) {
  if (rule === 'sum') return sumModel(experiment.x, h, experiment.coefficient);
  if (rule === 'product') return productModel(experiment.x, h, experiment.frozen);
  return chainModel(experiment.x, h);
}
export function explored(checkpoint: Checkpoint) {
  return rules.filter(
    (rule) => checkpoint.experiments[rule].solved && checkpoint.experiments[rule].visitedLimit,
  ).length;
}
export function practiceSolved(checkpoint: Checkpoint) {
  return practiceCorrect.every((correct, i) => checkpoint.practice[i] === correct);
}
export function complete(checkpoint: Checkpoint) {
  return explored(checkpoint) === rules.length && practiceSolved(checkpoint);
}
