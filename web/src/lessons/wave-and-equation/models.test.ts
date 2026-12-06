import { describe, expect, it } from 'vitest';
import * as m from './models';

describe('the converter must be a multiplication', () => {
  it('a linear law gives evenly spaced crests', () => {
    const gaps = m.crestGaps('linear', Math.PI, 0, 5);
    expect(gaps).toHaveLength(5);
    // one cycle is 2π of angle at π radians per metre, so every crest is 2 m apart
    for (const g of gaps) expect(g).toBeCloseTo(2, 12);
    expect(m.gapsAreEqual(gaps)).toBe(true);
  });

  it('a quadratic law is a chirp: the gaps shrink without limit', () => {
    const gaps = m.crestGaps('quadratic', 1, 0, 5);
    expect(m.gapsAreEqual(gaps)).toBe(false);
    for (let i = 1; i < gaps.length; i++) expect(gaps[i]).toBeLessThan(gaps[i - 1]);
    // crests sit at √(2πn), so the first gap is √(2π)
    expect(gaps[0]).toBeCloseTo(Math.sqrt(2 * Math.PI), 12);
    expect(gaps[1]).toBeCloseTo(Math.sqrt(4 * Math.PI) - Math.sqrt(2 * Math.PI), 12);
  });

  it('adding a phase shifts the start but leaves every gap untouched', () => {
    const plain = m.crestGaps('linear', 2, 0, 4);
    const shifted = m.crestGaps('offset', 2, 1.1, 4);
    expect(m.gapsAreEqual(shifted)).toBe(true);
    shifted.forEach((g, i) => expect(g).toBeCloseTo(plain[i], 12));
    // ...but the first crest has moved
    expect(m.crestPositions('offset', 2, 1.1, 1)[0]).not.toBeCloseTo(
      m.crestPositions('linear', 2, 0, 1)[0],
      6,
    );
  });
});

describe('the exchange rates', () => {
  it('k is 2π divided by the wavelength, and walking one λ spends exactly 2π', () => {
    const lambda = 2.5;
    const k = m.waveNumber(lambda);
    expect(k).toBeCloseTo((2 * Math.PI) / 2.5, 12);
    expect(m.angleLaw('linear', lambda, k)).toBeCloseTo(2 * Math.PI, 12);
  });

  it('ω is 2π divided by the period, which is the same statement as 2πf', () => {
    const f = 3;
    expect(m.angularFrequency(f)).toBeCloseTo(2 * Math.PI * 3, 12);
    expect(m.angularFrequency(f)).toBeCloseTo((2 * Math.PI) / m.periodOf(f), 12);
  });
});

describe('why the wave has to be complex', () => {
  it('the complex wave has squared magnitude 1 everywhere — no forbidden positions', () => {
    for (let i = 0; i < 200; i++) {
      const x = i * 0.137,
        t = i * 0.071;
      expect(m.plane(3.2, 1.7, x, t).mod2).toBeCloseTo(1, 12);
    }
  });

  it('the real cosine drops to zero twice per wavelength', () => {
    const k = Math.PI; // λ = 2 m
    const zeros = [0.5, 1.5, 2.5, 3.5];
    for (const x of zeros) expect(m.realWave(k, 0, x, 0).mod2).toBeCloseTo(0, 12);
  });
});

describe('only the exponential survives differentiation', () => {
  it('the exponential returns a constant iω whatever the time', () => {
    const omega = 2.4;
    const samples = [0, 0.3, 1.1, 5.7, 12.9].map((t) => m.derivativeRatio('exponential', omega, t));
    for (const s of samples) {
      expect(s.constant).toBe(true);
      expect(s.re).toBeCloseTo(0, 12);
      expect(s.im).toBeCloseTo(omega, 12);
    }
  });

  it('the cosine ratio wanders and is undefined at its zeros', () => {
    const omega = 2;
    const a = m.derivativeRatio('cosine', omega, 0.2),
      b = m.derivativeRatio('cosine', omega, 0.9);
    expect(a.constant).toBe(false);
    expect(Math.abs(a.re - b.re)).toBeGreaterThan(0.1);
    expect(m.derivativeRatio('cosine', omega, Math.PI / (2 * omega)).defined).toBe(false);
  });
});

describe('attaching the wave to a particle', () => {
  it('reproduces the known de Broglie wavelength of a fast electron', () => {
    const { lambda } = m.deBroglie(m.ELECTRON_MASS, 1e6);
    expect(lambda).toBeGreaterThan(7.2e-10);
    expect(lambda).toBeLessThan(7.3e-10); // ≈ 0.73 nm, comparable to atomic spacing
  });

  it('a cricket ball has a wavelength far below anything physical', () => {
    const { lambda, relativeToAtom } = m.deBroglie(0.16, 30);
    expect(lambda).toBeLessThan(1e-33);
    expect(relativeToAtom).toBeLessThan(1e-23); // which is why it does not diffract
  });

  it('the i² cancellation turns −iω into +ℏω', () => {
    const omega = 4.5;
    const e = m.energyFromTimeDerivative(omega);
    expect(e.dPsiCoefficient.im).toBeCloseTo(-omega, 12);
    expect(e.iTimesMinusI).toBe(1);
    expect(e.energy).toBeCloseTo(m.HBAR * omega, 40);
  });

  it('curvature returns p squared, with p = ℏk', () => {
    const k = 5e9;
    const r = m.momentumSquaredFromCurvature(k);
    expect(r.p).toBeCloseTo(m.HBAR * k, 40);
    expect(r.pSquared).toBeCloseTo((m.HBAR * k) ** 2, 60);
  });
});

describe('the equation is a condition, not a tautology', () => {
  it('is satisfied exactly when ω = ℏk²/2m, and not otherwise', () => {
    const k = 1e10,
      mass = m.ELECTRON_MASS;
    const { required } = m.schrodingerResidual(k, mass, 0);
    expect(m.schrodingerResidual(k, mass, required).satisfied).toBe(true);
    expect(m.schrodingerResidual(k, mass, required * 1.2).satisfied).toBe(false);
  });
});

describe('the relativistic relation', () => {
  it('gives two branches separated by twice the rest energy', () => {
    const r = m.relativisticEnergy(0);
    expect(r.plus).toBeCloseTo(r.rest, 5);
    expect(r.minus).toBeCloseTo(-r.rest, 5);
    expect(r.plus - r.minus).toBeCloseTo(r.gap, 5);
  });

  it('agrees with the classical approximation only at low momentum', () => {
    const err = (p: number) => {
      const r = m.relativisticEnergy(p);
      return Math.abs(r.classical - r.plus) / r.plus;
    };
    const mc = m.ELECTRON_MASS * m.LIGHT;
    expect(err(mc * 1e-4)).toBeLessThan(1e-8); // everyday speeds: indistinguishable
    expect(err(mc)).toBeCloseTo(0.0607, 3); // p = mc: already 6% out
    expect(err(mc * 3)).toBeGreaterThan(0.5); // p = 3mc: the approximation has failed
  });
});
