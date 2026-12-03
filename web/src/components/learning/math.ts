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
