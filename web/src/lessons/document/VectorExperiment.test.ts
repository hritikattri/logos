import { expect, it } from 'vitest';
import { restoreVector } from './VectorExperiment';
import type { VectorSpec } from './VectorExperiment';
const spec: VectorSpec = {
  kind: 'vector-addition',
  a: [1, 0],
  b: [0, 1],
  first_label: 'A',
  second_label: 'B',
  unit: 'N',
};
it('restores bounded vector controls without treating malformed checkpoint values as geometry', () => {
  expect(restoreVector({ a: [99, -99], b: [NaN, 1] }, spec)).toEqual({ a: [2, -2], b: [0, 1] });
  expect(restoreVector({ a: ['1', 2], b: [1, 2, 3] }, spec)).toEqual({ a: [1, 0], b: [0, 1] });
  expect(restoreVector({ a: [-1, 0.3], b: [0.2, -0.1] }, spec)).toEqual({
    a: [-1, 0.3],
    b: [0.2, -0.1],
  });
});
