import { reviewedStories } from '../calculus-kit/narratives';
import { createLesson } from '../calculus-kit/Lesson';
import { Chart, colors, Dot } from '../calculus-kit/Chart';
import { control, menu, question, readings } from '../calculus-kit/authoring';
import { epsilonSquare, jumpWitness } from '../calculus-kit/models';
import type { Definition, Values } from '../calculus-kit/types';
function Bands({ values: v }: { values: Values }) {
  return (
    <Chart
      title="An input band around 2 maps into an output band around 4 only when delta is sufficiently small."
      xlim={[0.7, 3.3]}
      ylim={[0, 11]}
      curves={[{ fn: (x) => x * x }]}
    >
      {(s) => (
        <>
          <rect
            x="65"
            y={s.y(4 + v.epsilon)}
            width="505"
            height={s.y(4 - v.epsilon) - s.y(4 + v.epsilon)}
            fill={colors.gold}
            opacity=".18"
          />
          <rect
            x={s.x(2 - v.delta)}
            y="42"
            width={s.x(2 + v.delta) - s.x(2 - v.delta)}
            height="250"
            fill={colors.teal}
            opacity=".15"
          />
          <Dot x={s.x(2)} y={s.y(4)} open />
          <Dot x={s.x(2 + v.delta)} y={s.y((2 + v.delta) ** 2)} open color={colors.pink} />
        </>
      )}
    </Chart>
  );
}
function Adversary({ values: v }: { values: Values }) {
  const m = jumpWitness(v.delta, v.target);
  return (
    <Chart
      title="A witness inside every proposed input interval violates the output tolerance for a jump."
      xlim={[-1.2, 1.2]}
      ylim={[-1.6, 2]}
      curves={[
        { fn: () => -1, from: -1.2, to: -0.0001 },
        { fn: () => 1, from: 0.0001, to: 1.2 },
      ]}
    >
      {(s) => (
        <>
          <rect
            x="65"
            y={s.y(v.target + v.epsilon)}
            width="505"
            height={s.y(v.target - v.epsilon) - s.y(v.target + v.epsilon)}
            fill={colors.gold}
            opacity=".2"
          />
          <rect
            x={s.x(-v.delta)}
            y="42"
            width={s.x(v.delta) - s.x(-v.delta)}
            height="250"
            fill={colors.teal}
            opacity=".14"
          />
          <Dot x={s.x(m.x)} y={s.y(m.value)} color={colors.pink} />
        </>
      )}
    </Chart>
  );
}
export const definition: Definition = {
  id: 'epsilon-delta',
  labs: [
    {
      id: 'promise',
      title: 'Choose δ after the tolerance is set',
      description:
        'Shrink the input interval until every allowed output lies in the requested band. This model uses an exact error bound.',
      formula: String.raw`\lim_{x\to2}x^2=4`,
      controls: [
        control('epsilon', 'Output tolerance ε', 0.02, 2, 0.5),
        control('delta', 'Input radius δ', 0.001, 1, 0.3),
      ],
      presets: [
        { label: 'Use certified δ = ε / 5', values: (v) => ({ delta: v.epsilon / 5 }) },
        { label: 'Try a too-wide interval', values: { delta: 1 } },
      ],
      Diagram: Bands,
      measurements: (v) => {
        const m = epsilonSquare(v.epsilon, v.delta);
        return readings({
          'Boundary error bound': m.bound,
          'Largest input radius δ that works': m.largest,
          'All interior inputs fit?': m.valid ? 'yes — exact bound' : 'no — interval too wide',
          'Certified δ = ε/5': m.safe,
        });
      },
      domain:
        'ε and δ are positive. We test inputs strictly inside the interval, excluding x = 2. The boundary error is an upper bound for their output errors; the boundary points themselves are not included.',
      stories: reviewedStories('epsilon-delta', 'promise'),
      prediction: question(
        'Who chooses ε before δ in the limit definition?',
        [
          'The person proving the limit chooses both arbitrarily',
          'The challenger sets ε, then the response chooses δ',
          'δ must be chosen once for all ε',
        ],
        1,
        'A limit must answer every positive ε with a suitable positive δ, controlling every nearby input.',
      ),
    },
    {
      id: 'witness',
      title: 'Let an adversary pick the input',
      description:
        'Try to make a jump fit a small output tolerance. A witness inside every input radius exposes the failure.',
      formula: String.raw`f(x)=\operatorname{sgn}(x),\quad x\ne0`,
      controls: [
        menu('target', 'Proposed limit L', ['L = 0', 'L = 1']),
        control('epsilon', 'Output tolerance ε', 0.1, 0.9, 0.4),
        control('delta', 'Your proposed δ', 0.001, 1, 0.4),
      ],
      Diagram: Adversary,
      measurements: (v) => {
        const m = jumpWitness(v.delta, v.target);
        return readings({
          'Witness x': m.x,
          '|x| < δ?': Math.abs(m.x) < v.delta ? 'yes' : 'no',
          'f(x)': m.value,
          '|f(x) − L|': m.error,
          'Promise satisfied?': 'no — explicit witness',
        });
      },
      domain:
        'The two candidate limits are 0 and 1. The displayed ε range stays below 1, so the chosen witness fails for every positive δ, not just the slider values.',
      stories: reviewedStories('epsilon-delta', 'witness'),
      prediction: question(
        'If every δ admits one bad input inside the punctured interval, does the tolerance promise hold?',
        [
          'Yes, most inputs may be good',
          'No; every allowed input must fit',
          'Only if the bad input is positive',
        ],
        1,
        'One violating input is enough to defeat a proposed δ. The limit requires control of all nearby inputs.',
      ),
    },
  ],
  questions: [
    question(
      'Does a correct δ have to be the largest possible one?',
      ['Yes', 'No; any positive working radius is enough', 'Only for polynomials'],
      1,
      'The definition asks for existence, not an optimal radius.',
    ),
    question(
      'Why is x = a excluded from the input condition?',
      [
        'The limit concerns nearby behavior independently of the value at a',
        'Because all functions are undefined there',
        'To allow δ = 0',
      ],
      0,
      'The punctured neighborhood separates a limit from an assigned point value.',
    ),
  ],
  numeric: {
    prompt:
      'For f(x) = 3x near a = 2 and ε = 0.06, give the largest δ that works with strict input/output inequalities.',
    formula: String.raw`0<|x-2|<\delta\ \Rightarrow\ |3x-6|<0.06`,
    answer: 0.02,
    tolerance: 1e-8,
    explanation: 'The output error is exactly 3|x−2|, so δ = 0.06/3 = 0.02 works.',
  },
  result: String.raw`\delta=\varepsilon/3=0.02`,
  takeaway:
    'Choose the tolerance first, then prove that an entire punctured input neighborhood fits it.',
};
export default createLesson(definition);
