import { squareGrowth } from './squareGrowth';
import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Explanation } from './Explanation';
import { Diagram } from './Diagrams';
import { math } from '../../lib/math';
import {
  chainModel,
  complete,
  evaluate,
  initialCheckpoint,
  inputChange,
  productModel,
  restoreCheckpoint,
  sumModel,
} from './model';

describe('combining changes, independently of the diagrams', () => {
  it('typesets every authored stage and the fixed-height variation', () => {
    for (const rule of ['sum', 'product', 'chain'] as const)
      for (let stage = 0; stage < 4; stage++)
        for (const frozen of [false, true]) {
          expect(
            renderToStaticMarkup(createElement(Explanation, { rule, stage, frozen })),
          ).toContain('katex-mathml');
        }
  });
  it('keeps the SVG finite at the ends of every input and nudge range', () => {
    const states = initialCheckpoint();
    for (const rule of ['sum', 'product', 'chain'] as const)
      for (const x of rule === 'sum' ? [-2, 3] : rule === 'product' ? [0.35, 2] : [-1.8, 1.8])
        for (const slider of [0, 1000])
          for (const stage of [0, 3]) {
            const rendered = renderToStaticMarkup(
              createElement(Diagram, {
                rule,
                experiment: { ...states.experiments[rule], x, slider, stage },
              }),
            );
            expect(rendered).toMatch(/<svg[^>]+role="(?:img|group)"/);
            expect(rendered).not.toMatch(/NaN|Infinity|undefined/);
          }
  });
  it('adds signed finite changes, including cancellation and negative inputs', () => {
    for (const x of [-2, -0.2, 0, 1.5, 3])
      for (const k of [-4, -3, 0, 2, 4])
        for (const h of [0.4, 0.002, -0.001]) {
          const m = sumModel(x, h, k);
          expect(m.delta).toBeCloseTo((x + h) ** 2 + k * (x + h) - (x * x + k * x), 11);
          expect(m.rate * h).toBeCloseTo(m.delta, 12);
        }
    const cancelled = sumModel(1.5, 0.4, -3);
    expect(cancelled.derivative).toBe(0);
    expect(cancelled.delta).toBeCloseTo(0.4 ** 2, 14);
    expect(sumModel(1.5, 1e-8, -3).rate).toBeCloseTo(0, 7);
  });
  it('partitions the product exactly and retains the corner until the limit', () => {
    for (const x of [0.35, 1, 2])
      for (const h of [0.4, 0.001, -0.0001])
        for (const frozen of [false, true]) {
          const m = productModel(x, h, frozen);
          const next = ((x + h) ** 2 + 1) * (frozen ? 3 : 2 * (x + h) + 1);
          expect(m.delta).toBeCloseTo(next - m.p * m.q, 11);
          expect(m.rate * h).toBeCloseTo(m.delta, 11);
          const derivative = frozen ? 6 * x : 6 * x * x + 2 * x + 2; // Differentiate the expanded polynomial.
          expect(m.derivative).toBeCloseTo(derivative, 12);
          expect(productModel(x, 1e-9, frozen).rate).toBeCloseTo(derivative, 7);
          if (frozen) {
            expect(m.corner).toBeCloseTo(0, 14);
            expect(m.heightTerm).toBeCloseTo(0, 14);
          } else expect(m.corner).not.toBe(0);
        }
  });
  it('chains exact responses with correct signs, independent of finite-difference subtraction', () => {
    for (const x of [-1.8, -0.2, 0, 0.7, 1.6])
      for (const h of [0.4, 0.0004, -0.0001]) {
        const m = chainModel(x, h);
        expect(m.delta).toBeCloseTo(Math.sin((x + h) ** 2) - Math.sin(x * x), 12);
        expect(m.rate * h).toBeCloseTo(m.delta, 13);
        if (m.outerRate !== null) expect(m.innerRate * m.outerRate).toBeCloseTo(m.rate, 12);
        const eps = 1e-5;
        const numerical = (Math.sin((x + eps) ** 2) - Math.sin((x - eps) ** 2)) / (2 * eps);
        expect(m.derivative).toBeCloseTo(numerical, 7);
      }
    expect(chainModel(1.6, 0.01).innerRate).toBeGreaterThan(0);
    expect(chainModel(1.6, 0.01).outerRate).toBeLessThan(0);
    expect(chainModel(1.6, 0.01).rate).toBeLessThan(0);
  });
  it('never invents a quotient when the intermediate change is zero', () => {
    const m = chainModel(-0.2, 0.4);
    expect(m.du).toBe(0);
    expect(m.outerRate).toBeNull();
    expect(m.delta).toBe(0);
    expect(m.rate).toBe(0);
    expect(Number.isFinite(m.derivative)).toBe(true);
  });
  it('handles a zero inner derivative without claiming finite motion is zero', () => {
    expect(chainModel(0, 0.4).delta).toBeGreaterThan(0);
    expect(chainModel(0, 0.4).derivative).toBe(0);
    expect(chainModel(0, 1e-9).rate).toBeCloseTo(0, 8);
  });
  it('restores and bounds saved experiments and gates completion on actual answers', () => {
    const state = initialCheckpoint();
    state.active = 'chain';
    state.experiments.chain.x = -0.2;
    state.practiceOpen = true;
    expect(restoreCheckpoint(state)).toEqual(state);
    expect(restoreCheckpoint({ version: 4 })).toEqual(initialCheckpoint());
    state.experiments.chain.x = NaN;
    state.experiments.chain.stage = 99;
    state.experiments.chain.slider = -9;
    expect(restoreCheckpoint(state).experiments.chain).toMatchObject({
      x: 1.1,
      stage: 3,
      slider: 0,
    });
    expect(complete(state)).toBe(false);
    for (const part of Object.values(state.experiments)) {
      part.solved = true;
      part.visitedLimit = true;
    }
    expect(complete(state)).toBe(false);
    state.practice = [2, 0, 1];
    expect(complete(state)).toBe(true);
  });
  it('keeps all allowed slider states finite, and typesets the generic rules', () => {
    const state = initialCheckpoint();
    for (const [id, part] of Object.entries(state.experiments))
      for (const slider of [0, 200, 800, 1000]) {
        const result = evaluate(id as 'sum' | 'product' | 'chain', { ...part, slider });
        expect(Number.isFinite(result.rate)).toBe(true);
        expect(inputChange(slider)).toBeGreaterThan(0);
      }
    for (const tex of [
      String.raw`(p+q)'=p'+q'`,
      String.raw`(pq)'=q\,p'+p\,q'`,
      String.raw`(f\circ g)'=(f'\circ g)\,g'`,
    ])
      expect(math(tex)).toContain('katex-mathml');
  });
});

describe('two measurements of the growing square', () => {
  for (const seconds of [0.1, 0.05, 0.025]) {
    it(`accounts for the whole gain over ${seconds} seconds`, () => {
      for (const side of [3, 6]) {
        const m = squareGrowth(seconds, false, side),
          half = squareGrowth(seconds / 2, false, side);
        expect(m.gain).toBeCloseTo((side + 2 * seconds) ** 2 - side ** 2, 12);
        expect(half.corner / (seconds / 2)).toBeCloseTo(m.corner / seconds / 2, 12);
        expect(half.right / (seconds / 2)).toBeCloseTo(m.right / seconds, 12);
        expect(m.areaPerCm * m.cmPerSecond).toBeCloseTo(m.rate, 12);
        expect(squareGrowth(seconds, true, side).rate).toBeCloseTo(2 * side, 12);
      }
    });
  }
});
