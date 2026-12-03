import { reviewedStories } from '../calculus-kit/narratives';
import { createLesson } from '../calculus-kit/Lesson';
import { Chart, colors, Dot } from '../calculus-kit/Chart';
import { control, question, readings } from '../calculus-kit/authoring';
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
      stories: reviewedStories('taylor-series', 'match'),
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
      stories: reviewedStories('taylor-series', 'radius'),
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
