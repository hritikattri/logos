import { describe, expect, it } from 'vitest';
import * as m from './models';
describe('independent checks for the new calculus models', () => {
  it('keeps a derivative ratio separate from a quotient derivative', () => {
    const x = 0.4,
      h = 1e-5,
      model = m.quotientTrap(x);
    expect(model.derivativeRatio).toBe(1);
    expect((m.quotientTrap(x + h).original - m.quotientTrap(x - h).original) / (2 * h)).toBeCloseTo(
      model.quotientDerivative,
      8,
    );
    expect(model.quotientDerivative).not.toBe(model.derivativeRatio);
  });
  it('preserves a circle exactly and separates tangent and finite constraints', () => {
    for (const angle of [0, 37, 90, 180, 230, 270])
      for (const step of [0.5, 0.01, -0.001]) {
        const p = m.circle(angle, step);
        expect(p.x * p.x + p.y * p.y).toBeCloseTo(4, 12);
        expect(p.linearChange + p.remainder).toBeCloseTo(0, 12);
      }
    expect(m.circle(0, 0.1).slope).toBeNull();
    expect(m.circle(90, 0.1).slope).toBeCloseTo(0, 12);
  });
  it('links rod endpoint rates without stretching it', () => {
    for (const x of [0.3, 1.8, 2.95])
      for (const speed of [0.1, 0.5, 1]) {
        const p = m.ladder(x, speed);
        expect(p.x * p.x + p.y * p.y).toBeCloseTo(9, 12);
        expect(p.x * p.vx + p.y * p.vy).toBeCloseTo(0, 12);
      }
    expect(m.ladder(1.8, 2 / 3).vy).toBeCloseTo(-0.5, 12);
  });
  it('makes a point value irrelevant to a punctured limit and constructs oscillation witnesses', () => {
    for (const assigned of [-2, 2, 5])
      expect(m.hole(0.001, assigned)).toMatchObject({ left: 1.999, right: 2.001, limit: 2 });
    for (const n of [1, 5, 40]) {
      const w = m.oscillation(n);
      expect(Math.sin(1 / w.x)).toBeCloseTo(1, 12);
      expect(Math.sin(1 / w.z)).toBeCloseTo(-1, 12);
    }
  });
  it('certifies entire epsilon-delta neighborhoods and defeats the jump for every tested radius', () => {
    for (const epsilon of [0.02, 0.1, 0.5, 2]) {
      const p = m.epsilonSquare(epsilon, epsilon / 5);
      expect(p.valid).toBe(true);
      for (const factor of [-0.999, -0.5, 0.5, 0.999]) {
        const h = p.safe * factor;
        expect(Math.abs((2 + h) ** 2 - 4)).toBeLessThan(epsilon);
      }
      expect(m.epsilonSquare(epsilon, p.largest * 1.01).valid).toBe(false);
    }
    for (const delta of [1e-9, 0.001, 0.1, 1])
      for (const target of [0, 1]) {
        const w = m.jumpWitness(delta, target);
        expect(Math.abs(w.x)).toBeLessThan(delta);
        expect(w.error).toBeGreaterThan(0.9);
      }
  });
  it('compares vanishing orders stably, including tiny inputs', () => {
    for (const h of [0.5, 0.01, -0.001]) {
      expect(m.vanishing(h, 0).ratio).toBeCloseTo(Math.sin(2 * h) / h, 12);
      expect(m.vanishing(h, 1).ratio).toBeCloseTo((1 - Math.cos(h)) / (h * h), 7);
    }
    expect(m.vanishing(1e-12, 0).ratio).toBeCloseTo(2, 12);
    expect(m.vanishing(1e-12, 1).ratio).toBeCloseTo(0.5, 12);
    for (const n of [1, 20]) {
      const p = m.infinityTrap(n);
      expect(1 + Math.sin(p.x) / p.x).toBeCloseTo(1, 12);
      expect(1 + Math.cos(p.z)).toBeCloseTo(0, 12);
    }
  });
  it('checks Riemann errors against polynomial identities and signed distance', () => {
    for (const t of [0.3, 1, 2.5])
      for (const n of [1, 4, 40]) {
        expect(m.riemann(t, n, 1, 0)).toBeCloseTo(m.displacement(t, 0), 12);
        expect(m.displacement(t, 1) - m.riemann(t, n, 1, 1)).toBeCloseTo(t ** 3 / (12 * n * n), 12);
        expect(m.riemann(t, n, 2, 0) - m.riemann(t, n, 0, 0)).toBeCloseTo((t * t) / n, 12);
      }
    expect(m.displacement(2, 0)).toBe(0);
    expect(m.totalDistance(2, 0)).toBe(1);
    expect(m.totalDistance(2, 1)).toBeCloseTo(0.5, 12);
  });
  it('turns a moving-endpoint area into the correct limiting height', () => {
    for (const t of [0.2, 1, 2.5])
      for (const h of [0.5, 0.01]) {
        const p = m.sliver(t, h),
          F = (x: number) => x + x ** 3 / 3;
        expect(p.delta).toBeCloseTo(F(t + h) - F(t), 12);
        expect(p.rate * h).toBeCloseTo(p.delta, 12);
      }
    expect(m.sliver(1, 1e-9).rate).toBeCloseTo(2, 8);
  });
  it('equates average height with an antiderivative secant and keeps absolute area separate', () => {
    for (const a of [-1, 0, 1])
      for (const width of [0.2, 1, 2]) {
        const p = m.average(a, width);
        expect(p.mean).toBeCloseTo((p.b ** 3 - a ** 3) / (3 * width), 12);
        const s = m.signedAverage(a, width);
        expect(s.total).toBeGreaterThanOrEqual(Math.abs(s.signed) - 1e-12);
      }
    expect(m.average(0, 3).mean).toBe(3);
    expect(m.signedAverage(0, 2)).toMatchObject({ signed: 0, total: 1, mean: 0 });
  });
  it('keeps successive derivatives and second differences distinct', () => {
    const t = 1.5,
      h = 1e-5,
      p = m.motion(t);
    expect(p.velocity).toBe(-0.25);
    expect(p.acceleration).toBe(3);
    expect((m.motion(t + h).position - m.motion(t - h).position) / (2 * h)).toBeCloseTo(
      p.velocity,
      8,
    );
    expect((m.motion(t + h).velocity - m.motion(t - h).velocity) / (2 * h)).toBeCloseTo(
      p.acceleration,
      8,
    );
    expect(p.jerk).toBe(6);
    for (const x of [-2, 0, 1])
      expect(m.secondDifference(x, 1e-10).scaled).toBeCloseTo(-Math.cos(x), 12);
  });
  it('bounds cosine Taylor errors and respects the geometric convergence radius', () => {
    for (const a of [-1, 0, 1])
      for (const x of [-2.5, -0.2, 0, 0.8, 2.5])
        for (const n of [0, 2, 4, 10]) {
          const p = m.cosineTaylor(x, a, n);
          expect(p.error).toBeLessThanOrEqual(p.bound + 1e-12);
          expect(m.cosineTaylor(a, a, n).error).toBe(0);
        }
    for (const x of [-1.2, -1, 0.2, 0.8, 1.2])
      for (const n of [0, 5, 15]) {
        const p = m.geometric(x, n);
        expect(p.target! - p.value).toBeCloseTo(p.remainder!, 10);
      }
    expect(m.geometric(1, 5).target).toBeNull();
    expect(m.geometric(-1, 4).value).toBe(1);
    expect(m.geometric(-1, 5).value).toBe(0);
  });
  it('accounts for signed Taylor area pieces and factorial integrals', () => {
    const F = (x: number) => x + (x * x) / 2 + x ** 3 / 3;
    for (const a of [-1, -0.5, 0, 1])
      for (const h of [0.02, 0.2, 1]) {
        const p = m.geometricArea(a, h);
        expect(p.delta).toBeCloseTo(F(a + h) - F(a), 12);
        expect(p.delta - p.rectangle - p.triangle).toBeCloseTo(h ** 3 / 3, 12);
      }
    for (const n of [1, 2, 6]) {
      const p = m.integratedPower(1, n);
      expect(p.value).toBeCloseTo(1 / m.factorial(n), 12);
      expect(p.value / p.rectangle).toBeCloseTo(p.ratio, 12);
    }
    expect(m.geometricArea(0, 0.2).triangle).toBeCloseTo(0.02, 12);
  });
  it('bounds normalized local-map error and distinguishes exact fixed points from stability', () => {
    for (const a of [-2, 0, 2])
      for (const h of [0.5, 0.001])
        for (const u of [-1, -0.5, 0, 0.5, 1]) {
          const p = m.localMap(a, h, u);
          expect(p.exact).toBeCloseTo(((a + h * u) ** 2 - a * a) / h, 10);
          expect(Math.abs(p.exact - p.linear)).toBeLessThanOrEqual(h + 1e-12);
        }
    expect(m.logistic(2.5, 0.61, 30).error).toBeLessThan(1e-8);
    expect(m.logistic(3.2, 0.6885, 10).error).toBeGreaterThan(0.001);
    const fixed = 1 - 1 / 3.2;
    expect(m.logistic(3.2, fixed, 40).error).toBe(0);
    expect(m.logistic(3, 0.6, 10).stability).toBe('linear test inconclusive');
  });
});
