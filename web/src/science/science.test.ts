import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { validateModel } from './validation';
import fixtures from '../../../simulations/reference.json';
import { area } from './signedArea';
import { restore } from './model';
import { orbitSamples } from './orbit';
import { convert } from './units';
import { integrate } from './quadrature';
describe('scientific operations', () => {
  it('converts units reversibly and rejects incompatible dimensions', () => {
    expect(convert(1, 'au', 'km')).toBe(149597870.7);
    expect(convert(convert(2, 'julianYear', 's'), 's', 'julianYear')).toBeCloseTo(2);
    expect(() => convert(1, 's', 'km')).toThrow();
    expect(() => integrate(Math.sin, 0, 1, 3)).toThrow();
  });
  it('matches the independent signed polygon area and orientation', () => {
    validateModel(area);
    const v = restore(area, null);
    expect(area.calculate(v)[0].value).toBe(fixtures.signed_area);
    expect(area.calculate({ a: v.c, b: v.d, c: v.a, d: v.b })[0].value).toBe(-fixtures.signed_area);
  });
  it('tracks the analytical circular orbit', () => {
    const path = orbitSamples(1, 0);
    for (const { index, x, y } of fixtures.circle) {
      expect(path[index].x).toBeCloseTo(x, 3);
      expect(path[index].y).toBeCloseTo(y, 3);
    }
  });
  it('agrees across WASM and JS for bound, escaping, and truncated trajectories', async () => {
    const bytes = readFileSync(new URL('./orbit.wasm', import.meta.url));
    const { instance } = await WebAssembly.instantiate(bytes);
    const { memory, sample, positions } = instance.exports as {
      memory: WebAssembly.Memory;
      sample: (x: number, y: number) => number;
      positions: () => number;
    };
    for (const [speed, angle] of [
      [1, 0],
      [1.12, 15],
      [0.4, -45],
      [1.55, 0],
    ]) {
      const expected = orbitSamples(speed, angle);
      const rad = convert(angle, 'deg', 'rad');
      const n = sample(-speed * Math.sin(rad), speed * Math.cos(rad));
      expect(n).toBe(expected.length);
      const coords = new Float64Array(memory.buffer, positions(), 2 * n);
      for (let i = 0; i < n; i++) {
        expect(coords[i * 2]).toBeCloseTo(expected[i].x, 8);
        expect(coords[i * 2 + 1]).toBeCloseTo(expected[i].y, 8);
      }
    }
  });
});
