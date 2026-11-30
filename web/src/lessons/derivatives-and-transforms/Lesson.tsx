import { createLesson } from '../calculus-kit/Lesson';
import { Chart, colors, Dot } from '../calculus-kit/Chart';
import { control, question, readings, story } from '../calculus-kit/authoring';
import { localMap, logistic } from '../calculus-kit/models';
import { nudge } from '../calculus-kit/state';
import type { Definition, Values } from '../calculus-kit/types';
function Local({ values: v }: { values: Values }) {
  const h = nudge(v.zoom),
    offsets = [-1, -0.5, 0, 0.5, 1],
    palette = [colors.pink, colors.gold, colors.ink, colors.teal, '#667fa0'],
    X = (x: number) => 320 + 50 * x;
  return (
    <svg
      className="ck-custom-diagram"
      viewBox="0 0 640 350"
      role="img"
      aria-label="A square map acts on small input offsets. The normalized outputs approach multiplication by 2a, including reversal or collapse."
    >
      <text x="30" y="30" className="small">
        INPUT OFFSETS u = (x − a) / h
      </text>
      <text x="30" y="207" className="small">
        OUTPUT OFFSETS [f(x) − f(a)] / h
      </text>
      {[86, 260].map((y) => (
        <g key={y}>
          <line x1="70" x2="570" y1={y} y2={y} stroke="#9cb68a" />
          {[-4, -2, 0, 2, 4].map((x) => (
            <g key={x}>
              <line x1={X(x)} x2={X(x)} y1={y - 5} y2={y + 5} stroke="#9cb68a" />
              <text x={X(x)} y={y + 24} textAnchor="middle" className="small">
                {x}
              </text>
            </g>
          ))}
        </g>
      ))}
      {offsets.map((u, i) => {
        const m = localMap(v.a, h, u);
        return (
          <g key={u}>
            <path
              d={`M${X(u)} 91C${X(u)} 140 ${X(m.exact)} 190 ${X(m.exact)} 255`}
              stroke={palette[i]}
              fill="none"
              opacity=".6"
            />
            <circle cx={X(u)} cy="86" r="5" fill={palette[i]} />
            <circle
              cx={X(m.linear)}
              cy="260"
              r="7"
              fill="none"
              stroke={palette[i]}
              strokeDasharray="2 3"
            />
            <circle cx={X(m.exact)} cy="260" r="4" fill={palette[i]} />
          </g>
        );
      })}
      <text x="320" y="337" textAnchor="middle" className="small">
        Same scale on both lines. Filled: actual map. Ring: derivative prediction.
      </text>
    </svg>
  );
}
function Iteration({ values: v }: { values: Values }) {
  const m = logistic(v.r, v.start, v.n);
  return (
    <Chart
      title="Iterating a logistic map can attract or repel a fixed point according to its local derivative."
      xlim={[0, 1]}
      ylim={[0, 1]}
      curves={[{ fn: (x) => v.r * x * (1 - x) }, { fn: (x) => x, color: colors.gold, dash: true }]}
      yLabel="T(x)"
    >
      {(s) => (
        <>
          {m.values.slice(1).map((value, i) => {
            const before = m.values[i];
            return (
              <path
                key={i}
                d={`M${s.x(before)} ${s.y(i === 0 ? 0 : before)}V${s.y(value)}H${s.x(value)}`}
                stroke={colors.pink}
                fill="none"
                opacity=".7"
                strokeWidth="1.2"
              />
            );
          })}
          <Dot x={s.x(m.fixed)} y={s.y(m.fixed)} color={colors.ink} />
        </>
      )}
    </Chart>
  );
}
export const definition: Definition = {
  id: 'derivatives-and-transforms',
  labs: [
    {
      id: 'local',
      title: 'See a function stretch a neighborhood',
      description:
        'Zoom a cluster around a. Compare its actual normalized image with multiplication by the derivative.',
      formula: String.raw`\begin{aligned}f(x)&=x^2\\\frac{f(a+hu)-f(a)}h&=2au+hu^2\end{aligned}`,
      controls: [
        control('a', 'Neighborhood center a', -2, 2, 1),
        control('zoom', 'Zoom into the neighborhood →', 0, 1000, 150, 1),
      ],
      presets: [
        { label: 'Stretch by 4', values: { a: 2 } },
        { label: 'Reverse orientation', values: { a: -1.5 } },
        { label: 'Zero first-order response', values: { a: 0 } },
      ],
      Diagram: Local,
      measurements: (v) =>
        readings({
          'Neighborhood radius h': nudge(v.zoom),
          'Local multiplier f′(a)': 2 * v.a,
          'Largest normalized nonlinear error': nudge(v.zoom),
          'First-order orientation':
            v.a > 0 ? 'preserved' : v.a < 0 ? 'reversed' : 'zero first-order map',
        }),
      domain:
        'Both lines use the same numeric offset scale after division by h. Matching colors follow the same input. At a=0 the finite map still folds the neighborhood; only its first-order limit collapses.',
      stories: [
        story(
          'A derivative need not be pictured as a slope.',
          [
            'A function maps nearby inputs to nearby outputs. After subtracting the output at the center, inspect how that small neighborhood is stretched, compressed, or reversed.',
            'Normalize both changes by h so the first-order behavior stays visible while the neighborhood shrinks.',
          ],
          [['Local response', String.raw`f(a+hu)-f(a)=h f'(a)u+o(h)`]],
        ),
        story(
          'Separate the linear map from the nonlinear residue.',
          [
            'For the square, the exact normalized output is 2au + hu². The derivative prediction is the first term. The residual shrinks uniformly for the displayed offsets |u|≤1.',
            'Negative a reverses the ordering of nearby points. At a=0, the normalized nonlinear spread tends to zero, even though finite neighborhoods still have nonzero images.',
          ],
          [
            ['Exact local square map', String.raw`\frac{(a+hu)^2-a^2}{h}=2au+hu^2`],
            ['A uniform displayed bound', String.raw`|hu^2|\le h\quad(|u|\le1)`],
          ],
        ),
        story(
          'Composition multiplies local transformations.',
          [
            'If one map locally multiplies by g′ and the next by f′ at the intermediate value, their composition multiplies those responses.',
            'This viewpoint generalizes to several dimensions, where a local linear transformation can be a matrix rather than a single slope.',
          ],
          [['The one-dimensional chain rule', String.raw`(f\circ g)'(a)=f'(g(a))g'(a)`]],
        ),
      ],
      prediction: question(
        'A negative derivative means the local map does what to the order of nearby real inputs?',
        [
          'Always collapses them',
          'Reverses their order to first order',
          'Makes all outputs negative',
        ],
        1,
        'A negative local multiplier reverses orientation. It says nothing by itself about the sign of the function value.',
      ),
    },
    {
      id: 'fixed',
      title: 'Ask whether a fixed point holds its neighbors',
      description:
        'Iterate a logistic map. A point can stay fixed while nearby points move toward it or away from it.',
      formula: String.raw`\begin{aligned}T_r(x)&=rx(1-x)\\p&=1-\frac1r\end{aligned}`,
      controls: [
        control('r', 'Map parameter r', 1.2, 3.5, 2.5),
        control('start', 'Initial input x₀', 0.05, 0.95, 0.65),
        control('n', 'Number of iterations', 1, 40, 12, 1),
      ],
      presets: [
        { label: 'Attracting fixed point', values: { r: 2.5, start: 0.61 } },
        { label: 'Repelling fixed point', values: { r: 3.2, start: 0.6885 } },
        { label: 'Start exactly at the fixed point', values: (v) => ({ start: 1 - 1 / v.r }) },
        { label: 'Boundary of the linear test', values: { r: 3 } },
      ],
      Diagram: Iteration,
      measurements: (v) => {
        const m = logistic(v.r, v.start, v.n);
        return readings({
          'Fixed point p': m.fixed,
          'Local error multiplier T′(p)': m.multiplier,
          'Linear stability': m.stability,
          'Last iterate': m.values.at(-1)!,
          'Distance from p': m.error,
        });
      },
      domain:
        'The selected domain [0,1] maps into itself for these r values. The test is local: |T′(p)|<1 attracts, >1 repels, and =1 is inconclusive. An exact fixed input stays fixed, even when unstable.',
      stories: [
        story(
          'A fixed point is not automatically an attracting point.',
          [
            'Solving T(p)=p identifies a point that reproduces itself. It does not tell you what happens after a perturbation.',
            'Use the exact-fixed-point preset and compare it with a nearby initial value. Being stationary and being stable are different properties.',
          ],
          [['The two fixed points', String.raw`T_r(0)=0,\qquad T_r(1-1/r)=1-1/r`]],
        ),
        story(
          'Track a small error through the map.',
          [
            'Near p, an input error e becomes approximately T′(p)e. Repeated local multiplication shrinks small errors if the multiplier’s magnitude is below 1.',
            'For this nonzero logistic fixed point, the multiplier is 2−r. A negative multiplier makes nearby errors alternate sides.',
          ],
          [
            ['Local error dynamics', String.raw`T(p+e)-p=T'(p)e+O(e^2)`],
            ['This fixed point', String.raw`T_r'(p)=r(1-2p)=2-r`],
          ],
        ),
        story(
          'Know what the first-order test cannot say.',
          [
            'At |T′(p)|=1, higher-order behavior matters. The derivative alone does not decide stability.',
            'A repelling point can still hold an exactly fixed input forever. Local attraction also does not prove convergence from every possible initial point.',
          ],
          [
            [
              'Sufficient local criteria',
              String.raw`\begin{aligned}|T'(p)|<1&:\ \text{attracting}\\|T'(p)|>1&:\ \text{repelling}\end{aligned}`,
            ],
          ],
        ),
      ],
      prediction: question(
        'An unstable fixed point is used as the exact initial value in the mathematical map. Must it move away?',
        [
          'Yes, instability forces motion',
          'No; the exact fixed point still reproduces itself',
          'Only if its derivative is negative',
        ],
        1,
        'Instability concerns perturbations. The exact fixed point still satisfies T(p)=p.',
      ),
    },
  ],
  questions: [
    question(
      'A derivative of zero means which statement is justified?',
      [
        'The whole function is constant',
        'The first-order local map has zero response',
        'All finite output changes vanish',
      ],
      1,
      'Higher-order terms can remain; x² at zero is a concrete example.',
    ),
    question(
      'For a differentiable map, |T′(p)| = 1 implies what from the linear test alone?',
      ['Always attracting', 'Always repelling', 'Inconclusive'],
      2,
      'Higher-order terms must be examined at that boundary.',
    ),
  ],
  numeric: {
    prompt:
      'For the logistic map with r = 2.6, find the local error multiplier at its nonzero fixed point.',
    formula: String.raw`T_r'(p)=2-r`,
    answer: -0.6,
    tolerance: 1e-8,
    explanation: '2 − 2.6 = −0.6. Nearby errors alternate sides and shrink locally.',
  },
  result: String.raw`T_{2.6}'(p)=-0.6`,
  takeaway:
    'A derivative is a local linear response. Its sign controls orientation and its magnitude can diagnose local stability.',
};
export default createLesson(definition);
