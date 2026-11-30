import { expect, it } from 'vitest';
import { apply, DIAGONAL, HORIZONTAL, product, reflectionFrame } from './reflections';
it('the two complete orders anticommute on arbitrary vectors and preserve length', () => {
  for (const v of [
    [1, 2],
    [-1.5, 0.4],
    [0, 0],
    [2, -2],
  ] as [number, number][]) {
    const a = reflectionFrame(v, 0, 2),
      b = reflectionFrame(v, 1, 2);
    expect(a.tip).toEqual(apply(product(HORIZONTAL, DIAGONAL), v));
    expect(a.tip[0] + b.tip[0]).toBe(0);
    expect(a.tip[1] + b.tip[1]).toBe(0);
    expect(Math.hypot(...a.tip)).toBeCloseTo(Math.hypot(...v));
  }
});
it('the halfway deformation projects onto the mirror instead of pretending to be a reflection', () => {
  expect(reflectionFrame([1, 2], 0, 0.5).tip).toEqual([1.5, 1.5]);
  expect(reflectionFrame([1, 2], 1, 0.5).tip).toEqual([1, 0]);
});
it('every displayed row calculation gives the actual animated point', () => {
  for (const order of [0, 1])
    for (const t of [0, 0.3, 0.5, 1, 1.4, 2]) {
      const f = reflectionFrame([-1.2, 1.7], order, t);
      expect(apply(f.operator, f.operand)).toEqual(f.tip);
      expect(apply(f.cumulative, [-1.2, 1.7])).toEqual(f.tip);
    }
});
it('clamps stored timeline limits to meaningful states', () => {
  expect(reflectionFrame([1, 2], 0, 99).tip).toEqual([2, -1]);
  expect(reflectionFrame([1, 2], 0, NaN).tip).toEqual([1, 2]);
});
