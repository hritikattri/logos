import { equation } from './equation';
import { determinant } from './algebra';
import type { Model, Values } from './model';
const signedArea = (v: Values) => determinant(v.a, v.b, v.c, v.d);
export const area: Model = {
  title: 'What happens when the columns trade places?',
  context:
    'The arrows trace two sides of a parallelogram. Follow the first arrow, then the second. A counterclockwise turn gives positive signed area.',
  controls: (
    [
      ['a', 'First column · x', 2],
      ['b', 'First column · y', 1],
      ['c', 'Second column · x', 1],
      ['d', 'Second column · y', 3],
    ] as const
  ).map(([key, label, initial]) => ({ key, label, initial, min: -3, max: 3, step: 1 })),
  calculate: (v) => [
    {
      label: 'Signed area',
      value: signedArea(v),
      unit: 'square units',
      law: String.raw`A=x_1 y_2-y_1 x_2`,
      calculation:
        'Multiply the first x-coordinate by the second y-coordinate. Subtract the product of the other two coordinates.',
      tex: equation`\det\!\begin{pmatrix}${v.a}&${v.c}\\${v.b}&${v.d}\end{pmatrix}=${v.a}\cdot${v.d}-${v.b}\cdot${v.c}`,
    },
  ],
  observation: (v) =>
    signedArea(v) === 0
      ? 'Both arrows lie on one line. The parallelogram has collapsed.'
      : `The turn is ${signedArea(v) > 0 ? 'counterclockwise' : 'clockwise'}. The shape covers ${Math.abs(signedArea(v))} square units.`,
};
