import { describe, expect, it } from 'vitest';
import * as m from './models';
import type { Complex } from './models';
describe('independent physics and algebra checks', () => {
  it('recovers the relativistic invariant, classical limit, and group velocity', () => {
    for (const p of [0, 0.01, 0.5, 1, 4]) {
      const e = m.energy(p);
      expect(e.total ** 2 - p * p).toBeCloseTo(1, 12);
      expect(e.total - 1).toBeCloseTo(e.kinetic, 12);
      expect(e.speed).toBeLessThan(1);
      const h = 1e-5;
      expect((m.energy(p + h).total - m.energy(p - h).total) / (2 * h)).toBeCloseTo(e.speed, 8);
    }
    expect(m.energy(0.01).kinetic / m.energy(0.01).classical).toBeCloseTo(1, 4);
  });
  it('the plane-wave derivatives independently return momentum and energy', () => {
    const k = 1.7,
      mass = 2,
      x = 0.8,
      t = 0.4,
      h = 1e-5,
      w = m.wave(k, mass, x, t);
    const dx = [
      (m.wave(k, mass, x + h, t).real - m.wave(k, mass, x - h, t).real) / (2 * h),
      (m.wave(k, mass, x + h, t).imag - m.wave(k, mass, x - h, t).imag) / (2 * h),
    ];
    expect(dx[1]).toBeCloseTo(k * w.real, 8);
    expect(-dx[0]).toBeCloseTo(k * w.imag, 8);
    const dt = [
      (m.wave(k, mass, x, t + h).real - m.wave(k, mass, x, t - h).real) / (2 * h),
      (m.wave(k, mass, x, t + h).imag - m.wave(k, mass, x, t - h).imag) / (2 * h),
    ];
    expect(-dt[1]).toBeCloseTo(w.energy * w.real, 8);
    expect(dt[0]).toBeCloseTo(w.energy * w.imag, 8);
  });
  it('each historical Klein–Gordon mixture has the displayed conserved signed density', () => {
    for (const b of [0, 0.5, 1, 1.8])
      for (const t of [0, 0.4, 2]) {
        const psi: Complex = [(1 + b) * Math.cos(t), (b - 1) * Math.sin(t)],
          dot: Complex = [-(1 + b) * Math.sin(t), (b - 1) * Math.cos(t)];
        const product = m.times([psi[0], -psi[1]], dot);
        expect(-product[1]).toBeCloseTo(m.kgMode(b, t).density, 12);
        expect(psi[0] ** 2 + psi[1] ** 2).toBeCloseTo(m.kgMode(b, t).modulus, 12);
      }
  });
  it('no scalar sign combination eliminates the mixed term', () => {
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        expect(Math.abs(2 * a * b)).toBe(2);
        expect(m.scalarSquare(a, b, 1).squared).not.toBe(2);
      }
  });
  it('reflections anticommute on arbitrary vectors while preserving length', () => {
    for (const [x, y] of [
      [1, 2],
      [-2, 0.4],
      [0, 0],
    ]) {
      const a = m.reflect(x, y, 0).final,
        b = m.reflect(x, y, 1).final;
      expect(a[0] + b[0]).toBe(0);
      expect(a[1] + b[1]).toBe(0);
      expect(Math.hypot(...a)).toBeCloseTo(Math.hypot(x, y), 12);
    }
  });
  it('all four Dirac matrices square to I and all six distinct pairs anticommute', () => {
    const set = m.matrices(4);
    for (let i = 0; i < 4; i++) {
      expect(m.multiply(set[i], set[i])).toEqual(m.identity(4));
      for (let j = i + 1; j < 4; j++) expect(m.norm(m.anti(set[i], set[j]))).toBe(0);
    }
    const small = m.matrices(2);
    expect(m.norm(m.anti(small[0], small[3]))).toBe(2);
  });
  it('the four displayed spinors are normalized eigenvectors of the independently constructed H', () => {
    const set = m.matrices(4);
    for (const p of [0, 0.3, 2, 3])
      for (const spin of [-1, 1])
        for (const branch of [-1, 1]) {
          const s = m.spinor(p, spin, branch);
          expect(s.probabilities.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
          const H = set[2].map((row, i) =>
            row.map((z, j) => m.add([z[0] * p, z[1] * p], set[3][i][j])),
          );
          const psi = s.components.map((c) => [[c, 0] as Complex]);
          const actual = m.multiply(H, psi);
          actual.forEach((row, i) => {
            expect(row[0][0]).toBeCloseTo(s.energy * s.components[i], 12);
            expect(row[0][1]).toBe(0);
          });
        }
  });
  it('Gaussian curves normalize to one and realize the asserted standard deviations', () => {
    for (const sigma of [0.25, 0.7, 2]) {
      const n = 4000,
        width = (16 * sigma) / n;
      let area = 0,
        variance = 0;
      for (let i = 0; i < n; i++) {
        const x = -8 * sigma + (i + 0.5) * width,
          d = m.gaussian(x, sigma) * width;
        area += d;
        variance += x * x * d;
      }
      expect(area).toBeCloseTo(1, 10);
      expect(Math.sqrt(variance)).toBeCloseTo(sigma, 10);
      expect(sigma * (1 / (2 * sigma))).toBe(0.5);
    }
  });
  it('the plate tightens the outgoing track and reversal ambiguities match the Lorentz-force sign', () => {
    const a = m.track(2, 1, 1, 1, 0.4),
      b = m.track(2, 1, -1, -1, 0.4);
    expect(a.after).toBeCloseTo(1.2);
    expect(a.before).toBe(2);
    expect(a.bend).toBe(b.bend);
    expect(m.track(2, 1, -1, 1, 0.4).bend).toBe(-a.bend);
  });
  it('annihilation conserves centre-of-momentum energy and paired removal preserves the excess', () => {
    for (const p of [0, 0.7, 3]) {
      const a = m.annihilation(p);
      expect(a.total).toBeCloseTo(2 * Math.sqrt(1 + p * p), 12);
      expect(a.photon ** 2 - p * p).toBeCloseTo(1, 12);
    }
    for (const excess of [0, 1, 8])
      for (const f of [0, 0.35, 1]) {
        const a = m.leftovers(100, excess, f);
        expect(a.matter - a.antimatter).toBeCloseTo(excess, 12);
      }
    expect(m.leftovers(100, 0, 1).matter).toBe(0);
  });
});
