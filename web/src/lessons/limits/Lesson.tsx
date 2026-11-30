import { createLesson } from '../calculus-kit/Lesson';
import { Chart, colors, Dot } from '../calculus-kit/Chart';
import { control, menu, question, readings, story } from '../calculus-kit/authoring';
import { hole, oscillation } from '../calculus-kit/models';
import { nudge } from '../calculus-kit/state';
import type { Definition, Values } from '../calculus-kit/types';
function Hole({ values: v }: { values: Values }) {
  const h = nudge(v.zoom);
  return (
    <Chart
      title="A line has a hole at (1,2) and an independently assigned value at x=1."
      xlim={[-1, 3]}
      ylim={[-2.5, 5.5]}
      curves={[{ fn: (x) => x + 1 }]}
    >
      {(s) => (
        <>
          <line
            x1={s.x(1)}
            x2={s.x(1)}
            y1={s.y(-2.5)}
            y2={s.y(5.5)}
            stroke="#a9be95"
            strokeDasharray="3 5"
          />
          <Dot x={s.x(1)} y={s.y(2)} open />
          <Dot x={s.x(1)} y={s.y(v.value)} color={colors.pink} />
          <Dot x={s.x(1 - h)} y={s.y(2 - h)} />
          <Dot x={s.x(1 + h)} y={s.y(2 + h)} />
        </>
      )}
    </Chart>
  );
}
function Counter({ values: v }: { values: Values }) {
  const o = oscillation(v.n);
  return (
    <Chart
      title={
        v.mode === 0
          ? 'The left and right sides approach different heights.'
          : 'An oscillating function has two sequences approaching zero with outputs +1 and −1.'
      }
      xlim={[-1, 1]}
      ylim={[-1.5, 1.5]}
      curves={
        v.mode === 0
          ? [
              { fn: () => -1, from: -1, to: -0.0001 },
              { fn: () => 1, from: 0.0001, to: 1 },
            ]
          : [
              { fn: (x) => (x === 0 ? NaN : Math.sin(1 / x)), from: -1, to: -0.0001 },
              { fn: (x) => Math.sin(1 / x), from: 0.0001, to: 1 },
            ]
      }
    >
      {(s) => (
        <>
          {v.mode === 0 ? (
            <>
              <Dot x={s.x(0)} y={s.y(-1)} open />
              <Dot x={s.x(0)} y={s.y(1)} open />
            </>
          ) : (
            <>
              <Dot x={s.x(o.x)} y={s.y(1)} />
              <Dot x={s.x(o.z)} y={s.y(-1)} color={colors.pink} />
            </>
          )}
        </>
      )}
    </Chart>
  );
}
export const definition: Definition = {
  id: 'limits',
  labs: [
    {
      id: 'hole',
      title: 'Move the point, keep the approach',
      description:
        'Change the assigned value at x = 1. The nearby values keep approaching the same height.',
      formula: String.raw`f(x)=\frac{x^2-1}{x-1}\quad(x\ne1)`,
      controls: [
        control('value', 'Assigned f(1)', -2, 5, 4),
        control('zoom', 'Approach from both sides →', 0, 1000, 150, 1),
      ],
      presets: [
        { label: 'Make the function continuous', values: { value: 2 } },
        { label: 'Move only the isolated point', values: { value: -1 } },
      ],
      Diagram: Hole,
      measurements: (v) => {
        const m = hole(nudge(v.zoom), v.value);
        return readings({
          'Input distance h': nudge(v.zoom),
          'f(1 − h)': m.left,
          'f(1 + h)': m.right,
          'Assigned f(1)': v.value,
          'Two-sided limit': 2,
        });
      },
      domain:
        'The original fraction is undefined at 1. The pink point is a separately assigned extension. The open circle marks the punctured formula, not a finite-width gap.',
      stories: [
        story(
          'Ask about nearby inputs, not the forbidden one.',
          [
            'The expression cannot be evaluated at x = 1. A limit asks a different question: where do outputs head for inputs arbitrarily close to 1, excluding 1 itself?',
            'Moving the isolated pink point does not move any neighboring values.',
          ],
          [['The two questions', String.raw`f(1)\quad\text{versus}\quad\lim_{x\to1}f(x)`]],
        ),
        story(
          'Simplify on the punctured neighborhood.',
          [
            'Factor and cancel only where x − 1 is nonzero. There the outputs are exactly x + 1.',
            'The left and right probes therefore approach 2. No input change is set equal to zero inside the original quotient.',
          ],
          [
            ['An equality with a domain', String.raw`\frac{(x-1)(x+1)}{x-1}=x+1\quad(x\ne1)`],
            ['The limit', String.raw`\lim_{x\to1}\frac{x^2-1}{x-1}=2`],
          ],
        ),
        story(
          'Continuity adds one more requirement.',
          [
            'An extension is continuous at 1 only when the assigned value equals the limit. The limit itself does not require that assignment.',
            'A finite table suggests a pattern. The cancellation gives a reason valid for every sufficiently nearby input.',
          ],
          [['Continuity at the point', String.raw`f(1)=\lim_{x\to1}f(x)=2`]],
          'A limit need not equal an assigned value, and the original formula need not be defined at the limiting point.',
        ),
      ],
      prediction: question(
        'If only the assigned value f(1) changes from 4 to −1, what happens to the limit?',
        ['It becomes −1', 'It stays 2', 'It stops existing'],
        1,
        'Changing one excluded input does not change how nearby values approach 2.',
      ),
    },
    {
      id: 'failure',
      title: 'Try to break a proposed limit',
      description:
        'Compare a jump with endless oscillation. Use witnesses that survive every closer approach.',
      formula: String.raw`\operatorname{sgn}(x)\quad\text{or}\quad\sin(1/x)`,
      controls: [
        menu('mode', 'Counterexample', [
          'Jump: opposite one-sided limits',
          'Oscillation: two witness sequences',
        ]),
        { ...control('n', 'Sequence index n', 1, 40, 3, 1), when: (v: Values) => v.mode === 1 },
      ],
      Diagram: Counter,
      measurements: (v) =>
        v.mode === 0
          ? readings({
              'Left-hand limit': -1,
              'Right-hand limit': 1,
              'Two-sided limit': 'does not exist',
            })
          : (() => {
              const m = oscillation(v.n);
              return readings({
                xₙ: m.x,
                'f(xₙ)': 1,
                zₙ: m.z,
                'f(zₙ)': -1,
                'Two-sided limit': 'does not exist',
              });
            })(),
      domain:
        'Neither counterexample is defined at zero. The oscillation plot is sampled and cannot resolve every oscillation. The explicit sequences, not the pixel pattern, justify the failure.',
      stories: [
        story(
          'A limit has to survive every route in the domain.',
          [
            'For the jump, inputs on the negative side give −1 and inputs on the positive side give +1. Shrinking the interval does not reconcile them.',
            'For sin(1/x), outputs can keep oscillating even on just the positive side.',
          ],
          [
            [
              'The jump',
              String.raw`\lim_{x\to0^-}\operatorname{sgn}(x)=-1,\quad\lim_{x\to0^+}\operatorname{sgn}(x)=1`,
            ],
          ],
        ),
        story(
          'Construct exact witnesses.',
          [
            'Choose inputs so their reciprocal angles land at the top and bottom of sine. Both sequences go to zero while their outputs remain different.',
            'A successful limit would force both output sequences to converge to the same number. These cannot.',
          ],
          [
            [
              'Two sequences, one approach point',
              String.raw`x_n=\frac1{\pi/2+2\pi n},\quad z_n=\frac1{3\pi/2+2\pi n}`,
            ],
            ['Outputs stay separated', String.raw`\sin(1/x_n)=1,\qquad\sin(1/z_n)=-1`],
          ],
        ),
        story(
          'A calculator can miss the bad route.',
          [
            'Seeing several values close to a candidate does not prove a limit. The claim must control all sufficiently close inputs in the domain.',
            'One-sided limits are separate questions. A two-sided limit exists only when both one-sided limits exist and agree.',
          ],
          [
            [
              'The logical test',
              String.raw`\lim_{x\to a}f(x)=L\ \Longleftrightarrow\ \lim_{x\to a^-}f(x)=\lim_{x\to a^+}f(x)=L`,
            ],
          ],
        ),
      ],
      prediction: question(
        'One chosen sequence gives outputs approaching 0. Does that prove a limit of 0?',
        ['Yes', 'No; other approaches may disagree', 'Only for positive inputs'],
        1,
        'A single well-behaved sequence is insufficient. Exact conflicting sequences disprove the limit.',
      ),
    },
  ],
  questions: [
    question(
      'Is f(a) required to exist for a finite limit at a to exist?',
      ['Yes', 'No', 'Only for fractions'],
      1,
      'The limit concerns a punctured neighborhood, not the value at a.',
    ),
    question(
      'A two-sided limit has left limit 2 and right limit 3. What follows?',
      ['The limit is 2.5', 'The limit is 3', 'The two-sided limit does not exist'],
      2,
      'The two one-sided limits must agree.',
    ),
  ],
  numeric: {
    prompt: 'Find the limit as x approaches 3. Do not substitute into the original denominator.',
    formula: String.raw`\lim_{x\to3}\frac{x^2-9}{x-3}`,
    answer: 6,
    tolerance: 1e-8,
    explanation: 'For x ≠ 3 the quotient is x + 3, so its limit is 6.',
  },
  result: String.raw`\lim_{x\to3}\frac{x^2-9}{x-3}=\lim_{x\to3}(x+3)=6`,
  takeaway:
    'A limit controls nearby behavior. Cancellation and counterexamples are stronger evidence than a finite list of samples.',
};
export default createLesson(definition);
