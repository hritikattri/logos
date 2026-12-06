import { expect, it } from 'vitest';
import { massColumn, radiatorArea, coverage, bands, fluxModel, pipeline } from './science';
it('reproduces the Jupiter column and thermal limits', () => {
  expect(massColumn(2) / 10).toBeCloseTo(168, 0);
  expect(massColumn(4) / massColumn(2)).toBe(0.25);
  expect(radiatorArea(150, 1) / radiatorArea(300, 1)).toBe(16);
  expect(radiatorArea(300, 0)).toBe(0);
  expect(coverage(0, 20)).toBe(0.2);
  expect(coverage(40, 20)).toBe(0.4);
  expect(coverage(40, 0)).toBe(0);
});
it('uses the W4 observation as a normalization, with independent intermediate bands', () => {
  expect(bands[3].flux).toBeCloseTo(4.1, 1);
  expect(bands.every((b) => b.sigma > 0)).toBe(true);
  expect(fluxModel(22, 100)).toBeCloseTo(bands[3].flux);
  expect(fluxModel(12, 200)).toBeGreaterThan(fluxModel(12, 100));
  expect(pipeline.at(-1)?.[1]).toBe(7);
});
