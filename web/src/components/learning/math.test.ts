import { expect, it } from 'vitest';
import {
  derivative,
  localValue,
  measuredPeriod,
  parseObservations,
  pendulum,
  sketchFeedback,
  TAU,
} from './math';
import { cross, dot, toWorld, areaModel, surface, surfaceSlope } from './spatialMath';
it('geometric additions match the full finite area difference', () => {
  for (const h of [0.02, 0.2, 0.8]) {
    const m = areaModel(h);
    expect(m.total).toBeCloseTo((m.p + m.dp) * (m.q + m.dq) - m.p * m.q, 12);
    expect(m.total / h).toBeCloseTo(8 + 2 * h, 12);
  }
});
it('rendering keeps vector handedness and the inverse construction has a family of exact solutions', () => {
  const u: [number, number, number] = [2, 0, 0];
  for (const x of [-0.8, 0.6, 1.4]) {
    const v: [number, number, number] = [x, 1.5, 1],
      n = cross(u, v);
    expect(n).toEqual([0, -2, 3]);
    expect(dot(n, u)).toBe(0);
    expect(dot(n, v)).toBeCloseTo(0, 12);
    expect(cross(toWorld(u), toWorld(v))).toEqual(toWorld(n));
  }
});
it('surface readouts match a finite difference independently of the camera', () => {
  for (const x of [-2, 0, 1.5])
    for (const y of [-2, 0, 2])
      expect((surface(x + 1e-5, y) - surface(x - 1e-5, y)) / 2e-5).toBeCloseTo(surfaceSlope(x), 8);
});
it('rescaling approaches a smooth tangent while the corner persists', () => {
  for (const a of [-0.8, 0, 1.2])
    for (const r of [1, 0.01, 0.0001])
      for (const u of [-1, -0.2, 1]) {
        expect(Math.abs(localValue('sin', a, r, u) - Math.cos(a) * u)).toBeLessThanOrEqual(
          (r * u * u) / 2 + 1e-12,
        );
        expect(localValue('square', a, r, u)).toBeCloseTo(2 * a * u + r * u * u, 12);
        expect(localValue('corner', a, r, u)).toBe(Math.abs(u));
      }
});
it('the pendulum conserves energy and recovers the small-angle period', () => {
  const length = 1.2,
    rows = pendulum(length, 5, 20),
    energy = (q: (typeof rows)[number]) =>
      0.5 * length * length * q.omega * q.omega + 9.81 * length * (1 - Math.cos(q.theta));
  expect(measuredPeriod(rows)).toBeCloseTo(TAU * Math.sqrt(length / 9.81), 2);
  for (const q of rows.filter((_, i) => i % 100 === 0))
    expect(energy(q)).toBeCloseTo(energy(rows[0]), 7);
  expect(measuredPeriod(pendulum(length, 110, 24))!).toBeGreaterThan(measuredPeriod(rows)! * 1.25);
});
it('CSV periods are measured independently and malformed samples are rejected', () => {
  const text =
    't,theta_degrees\n' +
    Array.from({ length: 101 }, (_, i) => `${i / 10},${20 * Math.cos((TAU * i) / 20)}`).join('\n');
  expect(measuredPeriod(parseObservations(text))).toBeCloseTo(2, 10);
  expect(() => parseObservations('t,theta_degrees\n0,1\n0,2\n1,0\n2,-1')).toThrow();
});
it('sketch feedback measures provided slopes without inventing samples', () => {
  expect(sketchFeedback(Array(81).fill(null)).rmse).toBeNull();
  const exact = Array.from({ length: 81 }, (_, i) => derivative(-2 + (4 * i) / 80));
  expect(sketchFeedback(exact).rmse).toBe(0);
  expect(sketchFeedback(exact.map((x) => -x)).message).toContain('opposite sign');
});
