import { describe, expect, it } from 'vitest';
import { initialCheckpoint, inputChange, model, restoreCheckpoint, variants } from './model';
import { story } from './explanation';
import { diagram } from './geometry';
const functions = {
  square: (x: number) => x * x,
  cube: (x: number) => x * x * x,
  root: Math.sqrt,
  reciprocal: (x: number) => 1 / x,
  sine: Math.sin,
};
describe('the mathematics behind the pictures', () => {
  for (const id of variants) {
    it(`${id}: exact changes agree with the original functions`, () => {
      for (const x of [0.7, 1.3, 2.7])
        for (const h of [0.65, 0.01, -0.001]) {
          const m = model(id, x, h);
          expect(m.delta).toBeCloseTo(functions[id](x + h) - functions[id](x), 12);
          expect(m.rate * h).toBeCloseTo(m.delta, 12);
        }
    });
    it(`${id}: the rate approaches an independent symmetric difference`, () => {
      const x = 1.4;
      const derivative = (functions[id](x + 0.00001) - functions[id](x - 0.00001)) / 0.00002;
      expect(model(id, x, 1e-8).rate).toBeCloseTo(derivative, 6);
    });
    it(`${id}: every authored stage typesets and every geometry stays finite`, () => {
      for (let stage = 0; stage < 4; stage++) {
        expect(story(id, stage)).toContain('katex');
        const picture = diagram(id, 1.5, inputChange(id, 1000), stage, true);
        expect(picture).not.toMatch(/NaN|undefined|Infinity/);
      }
    });
  }
  it('restores valid checkpoints and constrains malformed values', () => {
    const checkpoint = initialCheckpoint();
    checkpoint.active = 'cube';
    checkpoint.parts.cube.x = 2.1;
    checkpoint.parts.cube.stage = 3;
    expect(restoreCheckpoint(checkpoint)).toEqual(checkpoint);
    expect(restoreCheckpoint({ version: 2 })).toEqual(initialCheckpoint());
    checkpoint.parts.cube.x = Infinity;
    checkpoint.parts.cube.slider = 99999;
    checkpoint.parts.cube.stage = -2;
    expect(restoreCheckpoint(checkpoint).parts.cube).toMatchObject({
      x: 1.8,
      slider: 1000,
      stage: 0,
    });
  });
});
