import { expect, it } from 'vitest';
import { restoreLearning } from './checkpoints';
it('restores known study inputs without importing retired feature state or invalid values', () => {
  const saved = restoreLearning({
    version: 1,
    active: 'microscope',
    tools: {
      microscope: { kind: 'sin', depth: 3, anchor: 0.8, unknown: 5 },
      inverse: { v: [0.6, 1.5, 1] },
      cross: { view: 'top', projection: 'parallel' },
      notebook: { history: [] },
      pendulum: { angle: 180, length: 1.2 },
      harmonics: { amps: [1, 0.3, 0.2], muted: [false, true, false] },
      sketch: { sketch: Array(81).fill(null) },
    },
  });
  expect(saved.tools.microscope).toEqual({ kind: 'sin', depth: 3, anchor: 0.8 });
  expect(saved.tools.inverse?.v).toEqual([0.6, 1.5, 1]);
  expect(saved.tools.cross?.view).toBe('top');
  expect(saved.tools.pendulum).toEqual({ length: 1.2 });
  expect(saved.tools).not.toHaveProperty('notebook');
});
it('discards malformed arrays and unknown checkpoint versions', () => {
  expect(
    restoreLearning(
      JSON.parse(
        '{"version":1,"tools":{"microscope":{"__proto__":{},"constructor":"bad","depth":2}}}',
      ),
    ).tools.microscope,
  ).toEqual({ depth: 2 });
  expect(restoreLearning({ version: 1, active: 'notebook' }).active).toBeUndefined();
  expect(restoreLearning({ version: 2, tools: { cross: { tilt: 0.9 } } }).tools).toEqual({});
  expect(
    restoreLearning({
      version: 1,
      tools: {
        sketch: { sketch: [1] },
        inverse: { v: [0, NaN, 1] },
        harmonics: { amps: [1, -1, 1] },
      },
    }).tools,
  ).toEqual({ sketch: {}, inverse: {}, harmonics: {} });
});

it('keeps bounded explanation positions and new construction inputs alongside older checkpoints', () => {
  const restored = restoreLearning({
    version: 1,
    frames: {
      'reading:start': 2,
      cross: 11,
      product: 5,
      bad: -1,
      tooFar: 100,
      fraction: 0.5,
      constructor: 0,
    },
    tools: {
      cross: { tilt: 0.9, lean: 0.6, height: 0, reverse: true, view: 'top' },
      secant: { a: 1, h: 0.02, placed: true, ratio: 'rise' },
    },
  });
  expect(restored.frames).toEqual({ 'reading:start': 2, cross: 11, product: 5 });
  expect(restored.tools.cross).toEqual({
    tilt: 0.9,
    lean: 0.6,
    height: 0,
    reverse: true,
    view: 'top',
  });
  expect(restored.tools.secant).toEqual({ a: 1, h: 0.02, placed: true, ratio: 'rise' });
});
