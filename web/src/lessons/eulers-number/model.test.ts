import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Narrative } from './Narrative';
import { Plot } from './Plots';
import {
  clockModel,
  complete,
  compound,
  exponential,
  initialCheckpoint,
  inputChange,
  matchingBase,
  parts,
  restoreCheckpoint,
} from './model';

describe('exponential rates and the natural growth clock', () => {
  it('matches direct finite changes and keeps normalized rates independent of time', () => {
    for (const base of [0.5, 1, 2, Math.E, 4])
      for (const h of [1, 0.1, 0.00001, -0.001]) {
        const reference = exponential(base, 0, h).coefficient;
        for (const time of [-0.5, 0, 1, 2]) {
          const m = exponential(base, time, h);
          expect(m.delta).toBeCloseTo(base ** (time + h) - base ** time, 11);
          expect(m.finite * h).toBeCloseTo(m.delta, 12);
          expect(m.coefficient).toBe(reference);
          expect(m.finite / m.value).toBeCloseTo(reference, 12);
        }
      }
  });
  it('separates full-unit doubling from its derivative', () => {
    const full = exponential(2, 2, 1),
      small = exponential(2, 2, 1e-9);
    expect(full.coefficient).toBe(1);
    expect(full.finite).toBeCloseTo(4, 12);
    expect(small.coefficient).toBeCloseTo(0.6931471805599453, 9);
    expect(small.derivative).toBeCloseTo(4 * 0.6931471805599453, 12);
  });
  it('preserves tiny changes instead of subtracting two nearly equal powers', () => {
    const m = exponential(Math.E, 1, 1e-15);
    expect(m.coefficient).toBeCloseTo(1, 14);
    expect(m.delta).toBeGreaterThan(0);
    expect(m.finite).toBeCloseTo(Math.E, 13);
  });
  it('matches one finite nudge at a base below e, converging upward as h shrinks', () => {
    let previous = 0;
    for (const h of [1, 0.5, 0.1, 0.01, 0.00001]) {
      const base = matchingBase(h);
      expect(exponential(base, 0, h).coefficient).toBeCloseTo(1, 12);
      expect(base).toBeLessThan(Math.E);
      expect(base).toBeGreaterThan(previous);
      expect(Math.log(base)).toBeLessThan(1);
      previous = base;
    }
    expect(matchingBase(1)).toBeCloseTo(2, 14);
    expect(matchingBase(1e-9)).toBeCloseTo(Math.E, 7);
  });
  it('does not identify a finite e-based secant with the derivative', () => {
    for (const h of [1, 0.1, 0.001, 0.00001])
      expect(exponential(Math.E, 0, h).coefficient).toBeGreaterThan(1);
    expect(exponential(Math.E, 2, 0.00001).derivative).toBeCloseTo(Math.exp(2), 12);
  });
  it('connects integer compounding endpoints to the same finite calibration', () => {
    for (const n of [1, 2, 10, 100, 10000]) {
      expect(compound(n)).toBeCloseTo(matchingBase(1 / n), 12);
      expect(compound(n)).toBeCloseTo((1 + 1 / n) ** n, 10);
    }
    expect(compound(1)).toBe(2);
    expect(compound(10000)).toBeLessThan(Math.E);
  });
  it('handles decay, constant amounts, initial scales, and a rescaled time unit', () => {
    for (const k of [-1, -0.5, 0, 0.7, 1.5])
      for (const initial of [0.5, 2, 3])
        for (const time of [0, 1, 2]) {
          const m = clockModel(initial, k, time, 0.001);
          expect(m.value).toBeGreaterThan(0);
          expect(m.derivative / m.value).toBeCloseTo(k, 12);
          const eps = 0.00001;
          const numerical =
            (initial * Math.exp(k * (time + eps)) - initial * Math.exp(k * (time - eps))) /
            (2 * eps);
          expect(m.derivative).toBeCloseTo(numerical, 7);
          expect(clockModel(initial, k / 2, 2 * time, 0.001).value).toBeCloseTo(m.value, 12);
        }
    expect(clockModel(3, 0, 2, 1)).toMatchObject({ value: 3, delta: 0, derivative: 0, base: 1 });
  });
  it('restores safe checkpoints, including the finite-calibration constraint', () => {
    const state = initialCheckpoint();
    state.active = 'calibrate';
    state.experiments.calibrate.followCalibration = true;
    const saved = restoreCheckpoint(state);
    expect(saved.experiments.calibrate.base).toBeCloseTo(2, 14);
    expect(restoreCheckpoint(saved)).toEqual(saved);
    expect(restoreCheckpoint({ version: 7 })).toEqual(initialCheckpoint());
    state.experiments.clock.rate = Infinity;
    state.experiments.measure.base = -8;
    expect(restoreCheckpoint(state).experiments.clock.rate).toBe(0.7);
    expect(restoreCheckpoint(state).experiments.measure.base).toBe(0.5);
    expect(inputChange(1000)).toBe(0.00001);
    expect(complete(state)).toBe(false);
    for (const experiment of Object.values(state.experiments)) {
      experiment.visitedLimit = true;
      experiment.solved = true;
    }
    expect(complete(state)).toBe(false);
    state.practice = [2, 0, 1];
    expect(complete(state)).toBe(true);
  });
  it('typesets every narrative stage and keeps plots finite at all control bounds', () => {
    const state = initialCheckpoint();
    for (const part of parts) {
      for (let stage = 0; stage < 4; stage++)
        expect(renderToStaticMarkup(createElement(Narrative, { part, stage }))).toContain(
          'katex-mathml',
        );
      for (const base of [0.5, 1, 4])
        for (const time of [0, 2])
          for (const slider of [0, 1000])
            for (const rate of [-1, 0, 1.5]) {
              const svg = renderToStaticMarkup(
                createElement(Plot, {
                  part,
                  experiment: { ...state.experiments[part], base, time, slider, rate },
                }),
              );
              expect(svg).not.toMatch(/NaN|Infinity|undefined/);
            }
    }
  });
});
