import { expect, it } from 'vitest';
import { areaModel, cross, dot, surface, surfaceSlope, toWorld } from './model';
import type { V3 } from './model';
it('the three pieces exactly match the finite area change', () => {
  for (const h of [0.02, 0.45, 0.8]) {
    const m = areaModel(h);
    expect(m.total).toBeCloseTo((m.p + m.dp) * (m.q + m.dq) - m.p * m.q, 12);
    expect(m.total / h).toBeCloseTo(8 + 2 * h, 12);
  }
});
it('the displayed cross product is perpendicular across the whole tilt range', () => {
  const u: V3 = [2, 0, 0];
  for (const t of [-0.4, 0, 0.9, 1.8]) {
    const v: V3 = [0.6, 1.6, t],
      n = cross(u, v);
    expect(n[0]).toBeCloseTo(0, 12);
    expect(n[1]).toBeCloseTo(-2 * t, 12);
    expect(n[2]).toBe(3.2);
    expect(dot(u, n)).toBeCloseTo(0, 12);
    expect(dot(v, n)).toBeCloseTo(0, 12);
  }
});
it('the rendering coordinate conversion preserves handedness and dot products', () => {
  const a: V3 = [1, 2, 3],
    b: V3 = [-2, 1, 4];
  expect(cross(toWorld(a), toWorld(b))).toEqual(toWorld(cross(a, b)));
  expect(dot(toWorld(a), toWorld(b))).toBe(dot(a, b));
});
it('the slice tangent matches an independent centered difference', () => {
  for (const x of [-2, -0.7, 0, 1, 2])
    for (const y of [-2, 0.8, 2]) {
      const h = 1e-5;
      expect((surface(x + h, y) - surface(x - h, y)) / (2 * h)).toBeCloseTo(surfaceSlope(x), 8);
    }
});
