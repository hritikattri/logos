export const clamp = (x: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp(t);
export const num = (x: number, d = 3) => Number(x.toFixed(d)).toString();
export const TAU = Math.PI * 2;
export type XY = [number, number];
export type Bounds = { x: [number, number]; y: [number, number] };
export const sample = (f: (x: number) => number, lo: number, hi: number, n = 320): XY[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const x = lo + ((hi - lo) * i) / n;
    return [x, f(x)];
  });
export function localValue(kind: 'sin' | 'square' | 'corner', a: number, r: number, u: number) {
  if (kind === 'corner') return Math.abs(u);
  // The sine identity avoids subtracting almost equal numbers at deep zoom.
  if (kind === 'sin') return (2 * Math.cos(a + (r * u) / 2) * Math.sin((r * u) / 2)) / r;
  return 2 * a * u + r * u * u;
}
export type Pendulum = { t: number; theta: number; omega: number };
export function pendulum(length: number, degrees: number, duration = 18, dt = 0.008): Pendulum[] {
  let theta = (degrees * Math.PI) / 180,
    omega = 0;
  const out: Pendulum[] = [{ t: 0, theta, omega }],
    accel = (q: number) => (-9.81 / length) * Math.sin(q);
  for (let i = 1; i <= duration / dt; i++) {
    const a1 = omega,
      b1 = accel(theta),
      a2 = omega + (b1 * dt) / 2,
      b2 = accel(theta + (a1 * dt) / 2),
      a3 = omega + (b2 * dt) / 2,
      b3 = accel(theta + (a2 * dt) / 2),
      a4 = omega + b3 * dt,
      b4 = accel(theta + a3 * dt);
    theta += (dt / 6) * (a1 + 2 * a2 + 2 * a3 + a4);
    omega += (dt / 6) * (b1 + 2 * b2 + 2 * b3 + b4);
    out.push({ t: i * dt, theta, omega });
  }
  return out;
}
export function descendingCrossings(rows: { t: number; theta: number }[]) {
  const crossings: number[] = [];
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1],
      b = rows[i];
    if (a.theta > 0 && b.theta <= 0)
      crossings.push(a.t + ((b.t - a.t) * a.theta) / (a.theta - b.theta));
  }
  return crossings;
}
export function measuredPeriod(rows: { t: number; theta: number }[]) {
  const c = descendingCrossings(rows);
  if (c.length < 2) return null;
  return (c[c.length - 1] - c[0]) / (c.length - 1);
}
export function parseObservations(csv: string) {
  const lines = csv.trim().split(/\r?\n/);
  if (lines.length < 5 || lines.length > 20001)
    throw new Error('Use 4–20,000 measurements, with a t,theta_degrees header.');
  if (lines[0].trim().replace(/\s/g, '') !== 't,theta_degrees')
    throw new Error('The header must be t,theta_degrees (time in seconds).');
  const rows = lines.slice(1).map((line, i) => {
    const cells = line.split(',');
    if (cells.length !== 2 || cells.some((c) => c.trim() === ''))
      throw new Error(`Row ${i + 2} needs two numbers.`);
    const [t, degrees] = cells.map(Number);
    if (!Number.isFinite(t) || !Number.isFinite(degrees) || t < 0 || Math.abs(degrees) > 180)
      throw new Error(`Invalid time or angle at row ${i + 2}.`);
    return { t, theta: (degrees * Math.PI) / 180 };
  });
  if (rows.some((r, i) => i > 0 && r.t <= rows[i - 1].t))
    throw new Error('Times must increase strictly.');
  return rows;
}
export const derivative = (x: number) => 1.2 * x * x - 1.2;
export const original = (x: number) => 0.4 * x * x * x - 1.2 * x;
export function sketchFeedback(sketch: (number | null)[]) {
  const points = sketch.flatMap((v, i) =>
    v === null ? [] : [{ x: -2 + (4 * i) / (sketch.length - 1), y: v }],
  );
  if (points.length < 8)
    return {
      coverage: points.length / sketch.length,
      rmse: null,
      message: 'Draw across the panel. We compare only the positions you actually sketched.',
    };
  const wrongSign = points.filter(
    (p) => Math.abs(derivative(p.x)) > 0.3 && p.y * derivative(p.x) < -0.08,
  );
  const rmse = Math.sqrt(
    points.reduce((s, p) => s + (p.y - derivative(p.x)) ** 2, 0) / points.length,
  );
  return {
    coverage: points.length / sketch.length,
    rmse,
    message: wrongSign.length
      ? `Near x = ${num(wrongSign[Math.floor(wrongSign.length / 2)].x, 2)}, your slope has the opposite sign. Inspect whether the original curve rises or falls there.`
      : rmse < 0.25
        ? 'Your sketch follows the slope closely where you drew. Check the turning points at x = −1 and x = 1.'
        : 'The signs mostly agree. Now compare steepness: the derivative measures how much height changes per unit of x.',
  };
}
export type ExperimentState = { a: number; x: number; h: number; zoom: number };
export type Snapshot = { at: number; state: ExperimentState };
export type RecordEntry = {
  id: string;
  title: string;
  question: string;
  parent?: string;
  frames: Snapshot[];
};
export const initialExperiment: ExperimentState = { a: 0.6, x: 1, h: 0.9, zoom: 1 };
export function experimentBounds({ a, x, h, zoom }: ExperimentState): Bounds {
  return {
    x: [Math.min(-2.8 / zoom, x - 0.35), Math.max(3.2 / zoom, x + h + 0.35)],
    y: [-1, Math.max(6 / zoom, a * x * x, a * (x + h) ** 2) + 0.4],
  };
}
export function validState(s: unknown): s is ExperimentState {
  if (!s || typeof s !== 'object') return false;
  const p = s as ExperimentState;
  return [
    ['a', 0.1, 1.5],
    ['x', -1.5, 1.5],
    ['h', 0.03, 1.2],
    ['zoom', 0.8, 2.5],
  ].every(
    ([k, lo, hi]) =>
      typeof p[k as keyof ExperimentState] === 'number' &&
      Number.isFinite(p[k as keyof ExperimentState]) &&
      p[k as keyof ExperimentState] >= Number(lo) &&
      p[k as keyof ExperimentState] <= Number(hi),
  );
}
export function parseNotebook(text: string): RecordEntry[] {
  const data = JSON.parse(text);
  if (data.version !== 1 || !Array.isArray(data.records) || data.records.length > 100)
    throw new Error('Expected a Logos notebook version 1, with at most 100 experiments.');
  const ids = new Set<string>();
  for (const r of data.records) {
    if (
      typeof r.id !== 'string' ||
      ids.has(r.id) ||
      typeof r.title !== 'string' ||
      r.title.length > 160 ||
      typeof r.question !== 'string' ||
      r.question.length > 4000 ||
      (r.parent !== undefined && typeof r.parent !== 'string') ||
      !Array.isArray(r.frames) ||
      !r.frames.length ||
      r.frames.length > 5000
    )
      throw new Error('An experiment has invalid metadata or frames.');
    ids.add(r.id);
    if (
      r.frames.some(
        (f: Snapshot, i: number) =>
          !Number.isFinite(f.at) ||
          f.at < 0 ||
          (i > 0 && f.at < r.frames[i - 1].at) ||
          !validState(f.state),
      )
    )
      throw new Error('An experiment contains an invalid state or timeline.');
  }
  return data.records;
}
export type LessonSpec = {
  version: 1;
  title: string;
  intro: string;
  a: number;
  accent: 'green' | 'rose' | 'blue';
  steps: [string, string, string];
};
export const defaultLesson: LessonSpec = {
  version: 1,
  title: 'Where a secant becomes a tangent',
  intro:
    'Two points give an average slope. Bring them together and inspect the limiting slope at the first point.',
  a: 0.6,
  accent: 'green',
  steps: [
    'Choose a point on the curve. The green dot is the position where we want the slope.',
    'The amber line connects two points. Its slope is the average change in height per unit of x.',
    'Shrink h. For this parabola, the difference between secant and tangent slopes is exactly ah.',
  ],
};
export function parseLesson(text: string): LessonSpec {
  const s = JSON.parse(text);
  if (
    s.version !== 1 ||
    typeof s.title !== 'string' ||
    !s.title.trim() ||
    s.title.length > 120 ||
    typeof s.intro !== 'string' ||
    s.intro.length > 1000 ||
    !Number.isFinite(s.a) ||
    s.a < 0.1 ||
    s.a > 1.5 ||
    !['green', 'rose', 'blue'].includes(s.accent) ||
    !Array.isArray(s.steps) ||
    s.steps.length !== 3 ||
    s.steps.some((v: unknown) => typeof v !== 'string' || !v.trim() || v.length > 1500)
  )
    throw new Error(
      'This is not a valid version 1 parabola lesson. Check the title, three steps, coefficient, and palette.',
    );
  return s;
}
