import { createLesson } from '../calculus-kit/Lesson';
import { Chart, colors, Dot } from '../calculus-kit/Chart';
import { control, question, readings, story } from '../calculus-kit/authoring';
import { cosineTaylor, geometric } from '../calculus-kit/models';
import type { Definition, Values } from '../calculus-kit/types';
function Cosine({ values: v }: { values: Values }) {
  const m = cosineTaylor(v.x, v.center, v.degree);
  return (
    <Chart
      title="A Taylor polynomial matches cosine near its expansion center; its error grows away from that center."
      xlim={[-3, 3]}
      ylim={[-2, 2]}
      curves={[
        { fn: Math.cos },
        { fn: (x) => cosineTaylor(x, v.center, v.degree).value, color: colors.gold },
      ]}
    >
      {(s) => (
        <>
          <line
            x1={s.x(v.center)}
            x2={s.x(v.center)}
            y1="42"
            y2="292"
            stroke="#8fa67d"
            strokeDasharray="3 4"
          />
          <line
            x1={s.x(v.x)}
            x2={s.x(v.x)}
            y1={s.y(Math.cos(v.x))}
            y2={s.y(m.value)}
            stroke={colors.pink}
            strokeWidth="3"
          />
          <Dot x={s.x(v.x)} y={s.y(Math.cos(v.x))} />
          <Dot x={s.x(v.x)} y={s.y(m.value)} color={colors.gold} />
        </>
      )}
    </Chart>
  );
}
function Radius({ values: v }: { values: Values }) {
  const m = geometric(v.x, v.degree);
  return (
    <Chart
      title="A geometric Taylor series converges only inside its radius, despite the function existing at other inputs."
      xlim={[-1.5, 1.5]}
      ylim={[-5, 7]}
      curves={[
        { fn: (x) => 1 / (1 - x), from: -1.5, to: 0.999 },
        { fn: (x) => 1 / (1 - x), from: 1.001, to: 1.5 },
        { fn: (x) => geometric(x, v.degree).value, color: colors.gold },
      ]}
    >
      {(s) => (
        <>
          {[-1, 1].map((x) => (
            <line
              key={x}
              x1={s.x(x)}
              x2={s.x(x)}
              y1="42"
              y2="292"
              stroke={colors.pink}
              strokeDasharray="4 4"
            />
          ))}
          {m.target !== null && <Dot x={s.x(v.x)} y={s.y(m.target)} />}
          <Dot x={s.x(v.x)} y={s.y(m.value)} color={colors.gold} />
        </>
      )}
    </Chart>
  );
}
export const definition: Definition = {
  id: 'taylor-series',
  labs: [
    {
      id: 'match',
      title: 'Match one more local response',
      description:
        'Choose the center, degree, and test input. Compare the polynomial with the function and with an actual error bound.',
      formula: String.raw`P_n(x)=\sum_{k=0}^n\frac{f^{(k)}(a)}{k!}(x-a)^k`,
      controls: [
        control('center', 'Expansion center a', -1, 1, 0),
        control('degree', 'Polynomial degree n', 0, 10, 2, 1),
        control('x', 'Test input x', -2.5, 2.5, 0.8),
      ],
      presets: [
        { label: 'Match through fourth derivative', values: { degree: 4 } },
        { label: 'Move far from the center', values: { x: 2.5 } },
      ],
      Diagram: Cosine,
      measurements: (v) => {
        const m = cosineTaylor(v.x, v.center, v.degree);
        return readings({
          'cos(x)': Math.cos(v.x),
          'Taylor polynomial': m.value,
          'Actual absolute error': m.error,
          'Lagrange error bound': m.bound,
        });
      },
      domain:
        'Teal is cosine, gold its Taylor polynomial, pink the test error. The bound uses |cosine derivatives| ≤ 1 on the whole interval between a and x. Graph values outside the vertical window are clipped.',
      stories: [
        story(
          'A polynomial has adjustable local information.',
          [
            'Its constant term can match a function value. The next coefficient can match its first derivative, then the next its second derivative.',
            'Use powers of x−a so higher powers vanish at the expansion center after taking too few derivatives.',
          ],
          [['Match at a chosen center', String.raw`P_n^{(k)}(a)=f^{(k)}(a)\quad(0\le k\le n)`]],
        ),
        story(
          'Repeated differentiation explains the factorial.',
          [
            'Differentiating (x−a)^k exactly k times produces k!. Its coefficient must therefore be divided by k! to supply the desired kth derivative.',
            'Higher-order terms do not alter already matched lower-order derivatives at the center.',
          ],
          [
            [
              'One coefficient per derivative',
              String.raw`\left.\frac{d^k}{dx^k}\left[c_k(x-a)^k\right]\right|_{x=a}=k!c_k`,
            ],
            ['Cosine near zero', String.raw`P_4(x)=1-\frac{x^2}{2!}+\frac{x^4}{4!}`],
          ],
        ),
        story(
          'Matching is local; accuracy needs a remainder.',
          [
            'For cosine, every derivative has magnitude at most 1. The Lagrange remainder therefore supplies a checkable bound at any test input.',
            'Adding a degree does not always visibly improve the polynomial: cosine has zero odd derivatives at zero. A Taylor match is not a universal best fit on an entire interval.',
          ],
          [['Cosine remainder bound', String.raw`|\cos x-P_n(x)|\le\frac{|x-a|^{n+1}}{(n+1)!}`]],
          'A finite polynomial is an approximation. Equality to an infinite Taylor series requires the remainder to tend to zero.',
        ),
      ],
      prediction: question(
        'Why does the coefficient of (x−a)⁴ divide the fourth derivative by 4!?',
        [
          'For numerical convenience',
          'Four derivatives of (x−a)⁴ produce 4!',
          'Because all fourth derivatives are 1',
        ],
        1,
        'The factorial compensates for repeated use of the power rule.',
      ),
    },
    {
      id: 'radius',
      title: 'Find where adding terms stops helping',
      description:
        'A Taylor series can fail where its function is perfectly defined. Try the boundary and inputs outside it.',
      formula: String.raw`S_n(x)=\sum_{k=0}^nx^k`,
      controls: [
        control('degree', 'Highest power n', 0, 15, 4, 1),
        control('x', 'Test input x', -1.5, 1.5, 0.7),
      ],
      presets: [
        { label: 'Inside the radius', values: { x: 0.7 } },
        { label: 'Boundary x = −1', values: { x: -1 } },
        { label: 'Outside, function still defined', values: { x: 1.2 } },
        { label: 'At the pole x = 1', values: { x: 1 } },
      ],
      Diagram: Radius,
      measurements: (v) => {
        const m = geometric(v.x, v.degree);
        return readings({
          'Function value': m.target,
          'Partial sum': m.value,
          'Exact finite remainder': m.remainder,
          'Infinite series at this x': m.converges ? 'converges' : 'does not converge',
        });
      },
      domain:
        'The function is undefined at x = 1. The infinite geometric series converges only for |x| < 1. The finite-sum identity remains valid outside that interval when x ≠ 1.',
      stories: [
        story(
          'A finite identity does not guarantee convergence.',
          [
            'Multiplying the partial sum by 1−x makes intermediate powers cancel. The leftover term can be written exactly.',
            'Watch that leftover as n increases. Its fate depends on x.',
          ],
          [
            [
              'Finite remainder, x ≠ 1',
              String.raw`\frac1{1-x}-\sum_{k=0}^nx^k=\frac{x^{n+1}}{1-x}`,
            ],
          ],
        ),
        story(
          'The remainder decides whether the series equals the function.',
          [
            'For |x| < 1, x^(n+1) tends to zero. At x = −1 the partial sums alternate between 1 and 0, even though the function value is 1/2.',
            'For |x| > 1 the powers grow in magnitude, so the partial sums do not converge to the function.',
          ],
          [
            [
              'The convergence interval',
              String.raw`\sum_{k=0}^{\infty}x^k=\frac1{1-x}\quad\text{only when }|x|<1`,
            ],
          ],
        ),
        story(
          'Keep three claims separate.',
          [
            'The polynomial matches derivatives at its center. A finite remainder describes its current error. An infinite series represents the function only where that remainder tends to zero.',
            'Smoothness alone does not guarantee that a function equals its Taylor series. Convergence and equality need justification.',
          ],
          [['What must vanish', String.raw`f(x)-P_n(x)\longrightarrow0`]],
        ),
      ],
      prediction: question(
        'At x = −1, the geometric partial sums alternate 1, 0, 1, 0. Do they converge to the function value 1/2?',
        [
          'Yes, because 1/2 is their midpoint',
          'No; the partial sums do not converge',
          'Yes, once n is large enough',
        ],
        1,
        'An ordinary limit needs the sums themselves to settle. Their midpoint is not their limit.',
      ),
    },
  ],
  questions: [
    question(
      'In a Taylor polynomial centered at a, which powers organize the coefficients?',
      [
        ['Powers of x only', 'x^k'],
        ['Powers of x minus a', String.raw`(x-a)^k`],
        ['Powers of a', 'a^k'],
      ],
      1,
      'Powers of x−a isolate derivatives at the chosen center.',
    ),
    question(
      'Does a function being defined at x guarantee its Taylor series about 0 converges there?',
      ['Yes', 'No', 'Only for positive x'],
      1,
      'The geometric example at x = −1 or x = 1.2 disproves that claim.',
    ),
  ],
  numeric: {
    prompt:
      'For f(x)=exp(x), what is the coefficient of x² in the Taylor polynomial centered at zero?',
    answer: 0.5,
    tolerance: 1e-8,
    explanation: 'Every derivative of exp at zero is 1, so the coefficient is 1/2! = 1/2.',
  },
  result: String.raw`e^x=1+x+\frac{x^2}{2!}+\cdots`,
  takeaway:
    'Match derivatives with factorial-scaled coefficients, then investigate the remainder and convergence domain.',
};
export default createLesson(definition);
