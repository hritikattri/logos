import { createLesson } from '../calculus-kit/Lesson';
import { Chart, colors, Dot } from '../calculus-kit/Chart';
import { control, menu, question, readings, story } from '../calculus-kit/authoring';
import { infinityTrap, quotientTrap, vanishing } from '../calculus-kit/models';
import { nudge } from '../calculus-kit/state';
import type { Definition, Values } from '../calculus-kit/types';
function Vanish({ values: v }: { values: Values }) {
  const h = nudge(v.zoom),
    m = vanishing(h, v.mode);
  return (
    <Chart
      title="Numerator and denominator both vanish, but their nearby ratio has a finite limit."
      xlim={[-0.7, 0.7]}
      ylim={[-1.5, 2.5]}
      curves={[
        { fn: (x) => (v.mode === 0 ? Math.sin(2 * x) : 2 * Math.sin(x / 2) ** 2) },
        { fn: (x) => (v.mode === 0 ? x : x * x), color: colors.gold },
      ]}
    >
      {(s) => (
        <>
          <Dot x={s.x(h)} y={s.y(m.numerator)} />
          <Dot x={s.x(h)} y={s.y(m.denominator)} color={colors.gold} />
          <Dot x={s.x(0)} y={s.y(0)} open />
        </>
      )}
    </Chart>
  );
}
function Conditions({ values: v }: { values: Values }) {
  return v.mode === 0 ? (
    <Chart
      title="A quotient with nonzero denominator at zero does not qualify for the zero-over-zero rule."
      xlim={[-0.45, 0.45]}
      ylim={[-1, 3.5]}
      curves={[
        { fn: (x) => quotientTrap(x).original },
        { fn: (x) => quotientTrap(x).derivativeRatio, color: colors.pink, dash: true },
      ]}
    />
  ) : (
    <Chart
      title="The original quotient approaches one but the ratio of derivatives keeps oscillating."
      xlim={[1, 40]}
      ylim={[-0.2, 2.4]}
      curves={[
        { fn: (x) => 1 + Math.sin(x) / x },
        { fn: (x) => 1 + Math.cos(x), color: colors.pink, dash: true },
      ]}
    />
  );
}
export const definition: Definition = {
  id: 'l-hopitals-rule',
  labs: [
    {
      id: 'rates',
      title: 'Compare two vanishing responses',
      description:
        'The quotient is undefined at zero. Compare how quickly its numerator and denominator respond to the same nudge.',
      formula: String.raw`\frac{\sin(2x)}x\quad\text{or}\quad\frac{1-\cos x}{x^2}`,
      controls: [
        menu('mode', 'Vanishing pair', [
          'First-order: sin(2x) / x',
          'Second-order: (1 − cos x) / x²',
        ]),
        control('zoom', 'Shrink the common input h →', 0, 1000, 100, 1),
      ],
      Diagram: Vanish,
      measurements: (v) => {
        const h = nudge(v.zoom),
          m = vanishing(h, v.mode);
        return readings({
          h: h,
          Numerator: m.numerator,
          Denominator: m.denominator,
          'Their quotient': m.ratio,
          'First derivative quotient': m.derivativeRatio,
          Limit: m.limit,
        });
      },
      domain:
        'Teal is the numerator, gold the denominator. Read the numerical quotient, not the heights alone. The input h is positive and nonzero. The cosine difference is evaluated stably.',
      stories: [
        story(
          'Zero divided by zero is a question, not an answer.',
          [
            'Both functions vanish at the same point. Their nearby ratio depends on their relative rates, not on dividing the two zero values.',
            'For sin(2x)/x, the numerator is approximately 2x and the denominator is x. The same nudge appears in both.',
          ],
          [['Local linear comparison', String.raw`\sin(2h)=2h+o(h),\qquad h=h`]],
        ),
        story(
          'Use a theorem, not a cancellation slogan.',
          [
            'If f and g tend to zero, are differentiable on a punctured one-sided neighborhood, g and g′ are nonzero there, and f′/g′ has a finite or infinite limit L, then f/g tends to L. The corresponding infinity-over-infinity version also holds.',
            'In the second-order example, differentiating once still gives 0/0. Check the conditions again before a second application.',
          ],
          [
            ['First-order case', String.raw`\lim_{x\to0}\frac{\sin(2x)}x=\lim_{x\to0}2\cos(2x)=2`],
            [
              'Two applications, with conditions rechecked',
              String.raw`\lim_{x\to0}\frac{1-\cos x}{x^2}=\lim_{x\to0}\frac{\sin x}{2x}=\frac12`,
            ],
          ],
          'For a two-sided conclusion, apply a valid argument on each side and check that the limits agree.',
        ),
        story(
          'A ratio of derivatives is not the derivative of a ratio.',
          [
            'L’Hôpital replaces one limit problem by another under hypotheses. It does not assert that (f/g)′ equals f′/g′.',
            'The ordinary quotient rule answers a different question: how the quotient itself changes at an allowed input.',
          ],
          [
            [
              'Different operations',
              String.raw`\left(\frac fg\right)'=\frac{f'g-fg'}{g^2}\quad\ne\quad\frac{f'}{g'}`,
            ],
          ],
        ),
      ],
      prediction: question(
        'Is the quotient rule needed to form the replacement limit f′/g′?',
        [
          'Yes',
          'No; differentiate numerator and denominator separately under the theorem’s conditions',
          'Only if f is sine',
        ],
        1,
        'The replacement is a ratio of two derivatives, not the derivative of the original quotient.',
      ),
    },
    {
      id: 'conditions',
      title: 'Try the rule where it does not decide',
      description:
        'One example fails the indeterminate-form test. The other has a perfectly good limit while its derivative quotient refuses to settle.',
      formula: String.raw`\frac{x}{1+x}\quad\text{and}\quad\frac{x+\sin x}{x}`,
      controls: [
        menu('mode', 'Test the assumptions', [
          'At zero: not 0/0',
          'At infinity: derivative ratio has no limit',
        ]),
        {
          ...control('n', 'Witness sequence index', 1, 30, 2, 1),
          when: (v: Values) => v.mode === 1,
        },
      ],
      Diagram: Conditions,
      measurements: (v) =>
        v.mode === 0
          ? readings({
              'Original limit at zero': 0,
              'Derivative quotient limit': 1,
              '0/0 or ∞/∞?': 'neither — do not apply',
            })
          : (() => {
              const m = infinityTrap(v.n);
              return readings({
                'xₙ = 2πn': m.x,
                'Original ratio at xₙ': m.originalX,
                'Derivative ratio at xₙ': m.derivativeX,
                'Derivative ratio at xₙ + π': m.derivativeZ,
                'Original error bound after xₙ': m.bound,
              });
            })(),
      domain:
        'Teal is the original quotient; pink is the derivative quotient. In the infinity example, exact sequences and a bound establish the behavior; a finite plotted interval alone cannot prove it.',
      stories: [
        story(
          'First inspect what tends to what.',
          [
            'At zero, x/(1+x) has numerator tending to 0 and denominator tending to 1. Direct continuity already gives 0.',
            'The ratio of derivatives happens to tend to 1. That different number is not a contradiction: the rule’s hypotheses were never satisfied.',
          ],
          [
            [
              'An invalid shortcut',
              String.raw`\lim_{x\to0}\frac{x}{1+x}=0,\qquad\lim_{x\to0}\frac{1}{1}=1`,
            ],
          ],
        ),
        story(
          'An unsettled replacement does not destroy the original limit.',
          [
            'For (x + sin x)/x as x tends to infinity, the original difference from 1 has magnitude at most 1/x, so it tends to 1.',
            'But f′/g′ = 1 + cos x oscillates between 0 and 2. The required replacement limit does not exist, so this version of the rule is inconclusive.',
          ],
          [
            [
              'A direct bound wins',
              String.raw`\left|\frac{x+\sin x}{x}-1\right|\le\frac1x\longrightarrow0`,
            ],
            ['The replacement oscillates', String.raw`\frac{f'}{g'}=1+\cos x`],
          ],
        ),
        story(
          'Check, transform, then check again.',
          [
            'Indeterminate form, differentiability, nonvanishing denominator derivative, and a replacement limit all matter. Repeated applications require repeated checks.',
            'If a derivative quotient becomes worse, return to algebra, bounds, or another representation. A failed method is not a failed limit.',
          ],
          [
            [
              'A theorem is conditional',
              String.raw`\text{hypotheses + replacement limit}\ \Rightarrow\ \text{original limit}`,
            ],
          ],
        ),
      ],
      prediction: question(
        'If f′/g′ has no limit, must f/g also have no limit?',
        ['Yes', 'No; the rule may simply be inconclusive', 'Only at infinity'],
        1,
        'The theorem supplies a sufficient condition. The original ratio can converge even when the derivative ratio does not.',
      ),
    },
  ],
  questions: [
    question(
      'Which expression has a 0/0 form at zero?',
      [
        ['(exp x − 1) / x', String.raw`(e^x-1)/x`],
        ['x / (1 + x)', String.raw`x/(1+x)`],
        ['(1 + x) / x', String.raw`(1+x)/x`],
      ],
      0,
      'Only the first has both numerator and denominator tending to zero.',
    ),
    question(
      'After a first valid application gives another 0/0 form, what next?',
      [
        'Apply forever without checking',
        'Recheck the conditions before another application',
        'The limit cannot exist',
      ],
      1,
      'Each use has its own hypotheses.',
    ),
  ],
  numeric: {
    prompt:
      'Evaluate this limit. The numerator and denominator both vanish, and the denominator derivative is nonzero near zero.',
    formula: String.raw`\lim_{x\to0}\frac{\sin(3x)}{2x}`,
    answer: 1.5,
    tolerance: 1e-8,
    explanation: 'The derivative quotient tends to 3 cos(0)/2 = 3/2.',
  },
  result: String.raw`\lim_{x\to0}\frac{\sin(3x)}{2x}=\frac32`,
  takeaway:
    'Compare local responses only after checking the theorem. A ratio of derivatives is not a quotient derivative.',
};
export default createLesson(definition);
