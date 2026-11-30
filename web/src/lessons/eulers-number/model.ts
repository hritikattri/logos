export const parts = ['measure', 'calibrate', 'clock'] as const;
export type Part = (typeof parts)[number];
export const names: Record<Part, string> = {
  measure: 'Measure the rate',
  calibrate: 'Find the base',
  clock: 'Change the clock',
};
export const stages = ['Explore', 'Account', 'Take the limit', 'Connect'] as const;
export const correctAnswers: Record<Part, number> = { measure: 1, calibrate: 0, clock: 1 };
export const practiceCorrect = [2, 0, 1];
export interface Experiment {
  base: number;
  time: number;
  slider: number;
  rate: number;
  initial: number;
  stage: number;
  followCalibration: boolean;
  tangent: boolean;
  answer: number | null;
  solved: boolean;
  visitedLimit: boolean;
}
export interface Checkpoint {
  version: 1;
  active: Part;
  experiments: Record<Part, Experiment>;
  practiceOpen: boolean;
  practice: (number | null)[];
}
export function initialCheckpoint(): Checkpoint {
  const experiment = (base: number): Experiment => ({
    base,
    time: 1,
    slider: 0,
    rate: 0.7,
    initial: 2,
    stage: 0,
    followCalibration: false,
    tangent: false,
    answer: null,
    solved: false,
    visitedLimit: false,
  });
  return {
    version: 1,
    active: 'measure',
    experiments: { measure: experiment(2), calibrate: experiment(2.5), clock: experiment(Math.E) },
    practiceOpen: false,
    practice: [null, null, null],
  };
}
const record = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const bounded = (value: unknown, min: number, max: number, fallback: number) =>
  typeof value === 'number' && Number.isFinite(value)
    ? Math.max(min, Math.min(max, value))
    : fallback;
const choice = (value: unknown) =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 2 ? value : null;
export function restoreCheckpoint(raw: unknown): Checkpoint {
  const state = initialCheckpoint();
  if (
    !record(raw) ||
    raw.version !== 1 ||
    !parts.includes(raw.active as Part) ||
    !record(raw.experiments)
  )
    return state;
  state.active = raw.active as Part;
  for (const part of parts) {
    const saved = raw.experiments[part];
    if (!record(saved)) continue;
    const slider = bounded(saved.slider, 0, 1000, 0),
      follow = part === 'calibrate' && saved.followCalibration === true;
    state.experiments[part] = {
      base: follow
        ? matchingBase(inputChange(slider))
        : bounded(saved.base, 0.5, 4, state.experiments[part].base),
      time: bounded(saved.time, part === 'clock' ? 0 : -0.5, 2, 1),
      slider,
      rate: bounded(saved.rate, -1, 1.5, 0.7),
      initial: bounded(saved.initial, 0.5, 3, 2),
      stage: Math.floor(bounded(saved.stage, 0, 3, 0)),
      followCalibration: follow,
      tangent: saved.tangent === true,
      answer: choice(saved.answer),
      solved: saved.solved === true,
      visitedLimit: saved.visitedLimit === true,
    };
  }
  state.practiceOpen = raw.practiceOpen === true;
  const practice = raw.practice;
  if (Array.isArray(practice)) state.practice = [0, 1, 2].map((i) => choice(practice[i]));
  return state;
}
export function inputChange(slider: number) {
  return 10 ** ((-5 * slider) / 1000);
}
export function matchingBase(h: number) {
  return Math.exp(Math.log1p(h) / h);
}
export function compound(steps: number) {
  return Math.exp(steps * Math.log1p(1 / steps));
}
export function exponential(base: number, time: number, h: number, initial = 1) {
  const log = Math.log(base),
    value = initial * Math.exp(time * log);
  // expm1 avoids losing the small difference when a^h is very close to one.
  const relativeChange = Math.expm1(h * log),
    coefficient = relativeChange / h;
  return {
    value,
    delta: value * relativeChange,
    next: value * (1 + relativeChange),
    finite: value * coefficient,
    coefficient,
    derivative: value * log,
    relativeRate: log,
  };
}
export function clockModel(initial: number, rate: number, time: number, h: number) {
  const value = initial * Math.exp(rate * time),
    delta = value * Math.expm1(rate * h);
  return {
    value,
    delta,
    finite: delta / h,
    derivative: rate * value,
    base: Math.exp(rate),
    naturalTime: rate * time,
    relativeRate: rate,
  };
}
export function fmt(value: number, digits = 6): string {
  return Math.abs(value) < 1e-12 ? '0' : Number(value.toFixed(digits)).toString();
}
export function explored(state: Checkpoint) {
  return parts.filter(
    (part) => state.experiments[part].visitedLimit && state.experiments[part].solved,
  ).length;
}
export function complete(state: Checkpoint) {
  return (
    explored(state) === parts.length &&
    practiceCorrect.every((correct, i) => state.practice[i] === correct)
  );
}
