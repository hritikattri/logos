import { reviewedStories } from '../calculus-kit/narratives';
import { createLesson } from '../calculus-kit/Lesson';
import { Area, Chart, colors } from '../calculus-kit/Chart';
import { control, menu, question, readings } from '../calculus-kit/authoring';
import { displacement, riemann, sliver, totalDistance, velocity } from '../calculus-kit/models';
import { nudge } from '../calculus-kit/state';
import type { Definition, Values } from '../calculus-kit/types';
function Rectangles({ values: v }: { values: Values }) {
  const n = v.n,
    w = v.end / n,
    offset = v.rule === 0 ? 0 : v.rule === 1 ? 0.5 : 1;
  return (
    <Chart
      title="Signed velocity rectangles accumulate displacement; negative rectangles subtract."
      xlim={[0, 3.2]}
      ylim={[-1.2, 4.5]}
      curves={[{ fn: (t) => velocity(t, v.mode) }]}
      xLabel="time"
      yLabel="signed velocity"
    >
      {(s) => (
        <>
          {Array.from({ length: n }, (_, i) => {
            const value = velocity((i + offset) * w, v.mode);
            return (
              <rect
                key={i}
                x={s.x(i * w)}
                y={s.y(Math.max(0, value))}
                width={s.x((i + 1) * w) - s.x(i * w)}
                height={Math.abs(s.y(value) - s.y(0))}
                fill={value < 0 ? colors.pink : colors.teal}
                fillOpacity=".25"
                stroke={value < 0 ? colors.pink : colors.teal}
                strokeWidth=".6"
              />
            );
          })}
        </>
      )}
    </Chart>
  );
}
function Sliver({ values: v }: { values: Values }) {
  const h = nudge(v.zoom);
  return (
    <Chart
      title="A moving upper endpoint adds a thin strip whose area per width approaches the endpoint height."
      xlim={[0, 3.2]}
      ylim={[0, 11.5]}
      curves={[{ fn: (t) => 1 + t * t }]}
      xLabel="upper endpoint"
      yLabel="rate f(t)"
    >
      {(s) => (
        <>
          <Area fn={(t) => 1 + t * t} from={0} to={v.end} scale={s} />
          <Area fn={(t) => 1 + t * t} from={v.end} to={v.end + h} scale={s} color={colors.gold} />
          <rect
            x={s.x(v.end)}
            y={s.y(1 + v.end * v.end)}
            width={s.x(v.end + h) - s.x(v.end)}
            height={s.y(0) - s.y(1 + v.end * v.end)}
            fill="none"
            stroke={colors.pink}
            strokeWidth="2"
          />
        </>
      )}
    </Chart>
  );
}
export const definition: Definition = {
  id: 'integration',
  labs: [
    {
      id: 'accumulate',
      title: 'Add signed changes, not just heights',
      description:
        'Approximate a changing velocity by rectangles. Compare net displacement with total distance traveled.',
      formula: String.raw`\Delta s\approx\sum_i v(t_i^*)\,\Delta t`,
      controls: [
        menu('mode', 'Velocity model', ['v(t) = t − 1', 'v(t) = (t − 1)² − 1/4']),
        control('end', 'End time T', 0.2, 3, 2.5),
        control('n', 'Number of rectangles', 1, 100, 6, 1),
        menu('rule', 'Sampling rule', ['Left endpoint', 'Midpoint', 'Right endpoint']),
      ],
      Diagram: Rectangles,
      measurements: (v) =>
        readings({
          'Rectangle sum': riemann(v.end, v.n, v.rule, v.mode),
          'Exact displacement': displacement(v.end, v.mode),
          'Exact total distance': totalDistance(v.end, v.mode),
          'Signed sum error': riemann(v.end, v.n, v.rule, v.mode) - displacement(v.end, v.mode),
        }),
      domain:
        'Pink rectangles count negative velocity. Equal widths are used. Midpoint sampling is exact for a linear velocity, but not generally for a nonlinear one. Units multiply: velocity × time = displacement.',
      stories: reviewedStories('integration', 'accumulate'),
      prediction: question(
        'A velocity changes sign. Which integral gives total distance traveled?',
        [
          ['Integral of v', String.raw`\int v\,dt`],
          ['Integral of absolute v', String.raw`\int|v|\,dt`],
          ['The final velocity', String.raw`v(T)`],
        ],
        1,
        'Distance adds magnitudes. Negative velocity reverses direction but does not undo distance traveled.',
      ),
    },
    {
      id: 'sliver',
      title: 'Move the endpoint, measure the new strip',
      description:
        'Compare the exact added area with a rectangle built from the current endpoint height.',
      formula: String.raw`A(T)=\int_0^T(1+t^2)\,dt`,
      controls: [
        control('end', 'Starting endpoint T', 0.2, 2.5, 1),
        control('zoom', 'Shrink the endpoint nudge →', 0, 1000, 150, 1),
      ],
      Diagram: Sliver,
      measurements: (v) => {
        const m = sliver(v.end, nudge(v.zoom));
        return readings({
          h: nudge(v.zoom),
          'Exact added area': m.delta,
          'Endpoint rectangle': m.rectangle,
          'Finite area rate ΔA/h': m.rate,
          'Limiting height f(T)': m.height,
        });
      },
      domain:
        'The current rate is continuous. Teal is existing area, gold the added strip, pink the endpoint rectangle. h remains positive; the fundamental theorem also admits signed endpoint changes.',
      stories: reviewedStories('integration', 'sliver'),
      prediction: question(
        'As h tends to zero, what does the added strip’s area divided by h approach?',
        ['Zero', 'The current height f(T)', 'The entire area A(T)'],
        1,
        'The new strip’s average height approaches the endpoint height when f is continuous.',
      ),
    },
  ],
  questions: [
    question(
      'Does adding a constant C to an antiderivative change a definite integral?',
      ['Yes', 'No; it cancels between endpoints', 'Only for positive functions'],
      1,
      '[S(b)+C]−[S(a)+C] = S(b)−S(a).',
    ),
    question(
      'At T = 2 for v(t) = t − 1, displacement is zero. Is total distance zero?',
      ['Yes', 'No; the motion first reverses direction', 'Only for midpoint rectangles'],
      1,
      'The negative and positive displacements cancel, but distance is their sum of magnitudes.',
    ),
  ],
  numeric: {
    prompt: 'Find the net displacement for this signed velocity from t = 0 to t = 3.',
    formula: String.raw`v(t)=t-1`,
    answer: 1.5,
    tolerance: 1e-8,
    unit: 'length',
    explanation: 'The integral is [t²/2 − t] from 0 to 3 = 9/2 − 3 = 3/2.',
  },
  result: String.raw`\int_0^3(t-1)dt=\frac32`,
  takeaway:
    'Accumulate rate × input width, keep the sign, and use endpoint differences of an antiderivative.',
};
export default createLesson(definition);
