import { createLesson } from '../calculus-kit/Lesson';
import { Area, Chart, colors } from '../calculus-kit/Chart';
import { control, menu, question, readings, story } from '../calculus-kit/authoring';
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
      stories: [
        story(
          'A rate becomes a small change after multiplication by time.',
          [
            'Each rectangle represents an interval of time over which velocity is approximated as constant. Its signed area estimates a displacement.',
            'Increase the number of intervals. A curved velocity profile reveals why a finite approximation and an integral are different.',
          ],
          [['Finite accumulation', String.raw`\Delta s_i\approx v(t_i^*)\Delta t`]],
        ),
        story(
          'Refine the approximation into an integral.',
          [
            'For these continuous functions, Riemann sums approach the same integral as the largest subinterval width tends to zero. Different sampling rules can have different finite errors.',
            'A negative rate subtracts from net displacement. It still contributes positively to distance traveled.',
          ],
          [
            [
              'Two different quantities',
              String.raw`\Delta s=\int_0^T v(t)\,dt,\qquad D=\int_0^T|v(t)|\,dt`,
            ],
            ['Linear example', String.raw`\int_0^T(t-1)\,dt=\frac{T^2}{2}-T`],
          ],
          'Integrating signed velocity gives displacement, not total distance unless velocity keeps one sign.',
        ),
        story(
          'Recover a total from a rate.',
          [
            'An antiderivative S has S′ = v. The definite integral is S(T) − S(0), so adding a constant to S does not change the result.',
            'Knowing a rate alone cannot determine the initial position. You need an initial condition to locate the whole trajectory.',
          ],
          [['The evaluation theorem', String.raw`\int_a^b v(t)\,dt=S(b)-S(a)`]],
        ),
      ],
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
      stories: [
        story(
          'The output is an accumulated area.',
          [
            'Moving T adds a strip to A. That output change has a curved top, so its area is not exactly the endpoint height times h.',
            'Watch the discrepancy shrink faster than the strip width.',
          ],
          [['Exact area function', String.raw`A(T)=T+\frac{T^3}{3}`]],
        ),
        story(
          'Divide the entire strip by its width.',
          [
            'For this polynomial the extra area can be expanded exactly. Its leading term is f(T)h; the remaining terms become small after division by h.',
            'Continuity is the general ingredient: nearby heights become close to f(T), so the strip’s average height approaches it.',
          ],
          [
            ['Exact finite rate', String.raw`\frac{A(T+h)-A(T)}h=1+T^2+Th+\frac{h^2}{3}`],
            ['Take the limit', String.raw`A'(T)=1+T^2=f(T)`],
          ],
        ),
        story(
          'Area and slope are two views of the same local change.',
          [
            'The graph of f supplies the local rate of the accumulated quantity A. Its integral supplies the total change in A.',
            'The first part of the fundamental theorem needs continuity at the point for this simple pointwise conclusion. Integrability alone does not give A′ = f at every point.',
          ],
          [
            [
              'The local-to-total connection',
              String.raw`A(x)=\int_a^x f(t)dt\quad\Longrightarrow\quad A'(x)=f(x)`,
            ],
          ],
        ),
      ],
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
