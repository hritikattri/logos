import { createLesson } from '../calculus-kit/Lesson';
import { Chart, colors, Dot } from '../calculus-kit/Chart';
import { control, question, readings, story } from '../calculus-kit/authoring';
import { motion, secondDifference } from '../calculus-kit/models';
import { nudge } from '../calculus-kit/state';
import type { Definition, Values } from '../calculus-kit/types';
function Motion({ values: v }: { values: Values }) {
  const labels = ['position s', 'velocity v', 'acceleration a', 'jerk j'],
    keys = ['position', 'velocity', 'acceleration', 'jerk'] as const,
    ranges = [
      [-0.6, 0.6],
      [-1.2, 2.2],
      [-6.5, 6.5],
      [0, 7],
    ],
    palette = [colors.teal, colors.gold, colors.pink, colors.ink];
  return (
    <svg
      className="ck-custom-diagram"
      viewBox="0 0 640 420"
      role="img"
      aria-label="Position, velocity, acceleration, and jerk are aligned in time, each with its own vertical scale."
    >
      {keys.map((key, i) => {
        const top = 35 + i * 95,
          lo = ranges[i][0],
          hi = ranges[i][1],
          X = (t: number) => 165 + t * 170,
          Y = (n: number) => top + 58 - ((n - lo) / (hi - lo)) * 58,
          pts = Array.from({ length: 101 }, (_, j) => {
            const t = (2 * j) / 100;
            return `${X(t)},${Y(motion(t)[key])}`;
          }).join(' ');
        return (
          <g key={key}>
            <text x="20" y={top + 32} fill={palette[i]}>
              {labels[i]}
            </text>
            <line x1="165" x2="505" y1={Y(0)} y2={Y(0)} stroke="#c6d7b9" />
            <polyline points={pts} fill="none" stroke={palette[i]} strokeWidth="2.5" />
            <line
              x1={X(v.time)}
              x2={X(v.time)}
              y1={top}
              y2={top + 60}
              stroke="#91aa7d"
              strokeDasharray="3 4"
            />
            <circle cx={X(v.time)} cy={Y(motion(v.time)[key])} r="4" fill={palette[i]} />
            <text x="530" y={top + 32} className="small">
              {motion(v.time)[key].toFixed(3)}
            </text>
          </g>
        );
      })}
      <text x="165" y="412" className="small">
        t = 0
      </text>
      <text x="505" y="412" textAnchor="end" className="small">
        t = 2 · separate vertical scales
      </text>
    </svg>
  );
}
function Differences({ values: v }: { values: Values }) {
  const h = nudge(v.zoom),
    a = v.x;
  return (
    <Chart
      title="Two adjacent equal-width changes in cosine differ; that difference divided by h squared approaches the second derivative."
      xlim={[-3, 3]}
      ylim={[-1.4, 1.4]}
      curves={[{ fn: Math.cos }]}
    >
      {(s) => (
        <>
          <path
            d={`M${s.x(a - h)} ${s.y(Math.cos(a - h))}L${s.x(a)} ${s.y(Math.cos(a))}L${s.x(a + h)} ${s.y(Math.cos(a + h))}`}
            stroke={colors.gold}
            strokeWidth="3"
            fill="none"
          />
          {[a - h, a, a + h].map((x) => (
            <Dot key={x} x={s.x(x)} y={s.y(Math.cos(x))} />
          ))}
        </>
      )}
    </Chart>
  );
}
export const definition: Definition = {
  id: 'higher-order-derivatives',
  labs: [
    {
      id: 'motion',
      title: 'A rate has its own rate',
      description:
        'Move one time cursor across four related quantities. Their signs describe different aspects of the same motion.',
      formula: String.raw`s(t)=t^3-3t^2+2t`,
      controls: [control('time', 'Time t', 0, 2, 0.5)],
      presets: [
        { label: 'Moving backward, slowing down', values: { time: 1.5 } },
        { label: 'Acceleration changes sign', values: { time: 1 } },
      ],
      Diagram: Motion,
      measurements: (v) => {
        const m = motion(v.time);
        return readings({
          Position: m.position,
          Velocity: m.velocity,
          Acceleration: m.acceleration,
          Jerk: m.jerk,
        });
      },
      domain:
        'Each row has a different vertical scale and units: length, length/time, length/time², and length/time³. Compare signs and rates, not raw pixel heights across rows.',
      stories: [
        story(
          'Position and speed are not interchangeable.',
          [
            'A position can be positive while its velocity is negative. Acceleration describes how velocity changes, not where the object is.',
            'Follow the shared cursor. The velocity graph supplies slopes of the position graph; the acceleration graph supplies slopes of velocity.',
          ],
          [['First two changes', String.raw`v=s',\qquad a=v'=s''`]],
        ),
        story(
          'Differentiate the rate again.',
          [
            'For this polynomial, each derivative is another explicit function of time. A nonzero jerk means acceleration itself is changing.',
            'At t = 1.5, velocity is negative and acceleration is positive. The object is moving in the negative direction while its speed decreases, at that instant.',
          ],
          [
            [
              'The derivative chain',
              String.raw`\begin{aligned}v(t)&=3t^2-6t+2\\a(t)&=6t-6\\j(t)&=6\end{aligned}`,
            ],
          ],
        ),
        story(
          'Signs require a question.',
          [
            'Positive acceleration does not always mean increasing speed. Speed increases when velocity and acceleration have the same sign, and decreases when their signs oppose.',
            'At an instant with zero velocity, use nearby behavior rather than dividing by velocity or assigning a direction from acceleration alone.',
          ],
          [
            [
              'Different notation, different operation',
              String.raw`\frac{d^2s}{dt^2}\ne\left(\frac{ds}{dt}\right)^2`,
            ],
          ],
        ),
      ],
      prediction: question(
        'Velocity is negative and acceleration is positive. What happens to speed at that instant?',
        ['It increases', 'It decreases', 'It must be zero'],
        1,
        'Velocity moves toward zero from the negative side, so its magnitude decreases.',
      ),
    },
    {
      id: 'difference',
      title: 'Compare two equal input steps',
      description: 'A second derivative measures a change in changes. The scale is h², not h.',
      formula: String.raw`\frac{f(x+h)-2f(x)+f(x-h)}{h^2}`,
      controls: [
        control('x', 'Center x', -2, 2, 0.4),
        control('zoom', 'Shrink each equal step →', 0, 1000, 100, 1),
      ],
      Diagram: Differences,
      measurements: (v) => {
        const m = secondDifference(v.x, nudge(v.zoom));
        return readings({
          'First output change': m.first,
          'Next output change': m.next,
          'Change of changes': m.change,
          'Change of changes / h²': m.scaled,
          'Second derivative −cos x': m.limit,
        });
      },
      domain:
        'Both steps have the same width h and straddle x. Stable trigonometric identities preserve small differences. A finite second difference approximates, rather than equals, f″ in general.',
      stories: [
        story(
          'Subtract one first change from the next.',
          [
            'Take one step from x−h to x, then an equal step from x to x+h. If the slope is changing, those output changes differ.',
            'A concave-down portion of cosine has a negative second difference.',
          ],
          [['The difference of two changes', String.raw`[f(x+h)-f(x)]-[f(x)-f(x-h)]`]],
        ),
        story(
          'Two input scales appear.',
          [
            'Each output change is roughly a first derivative times h. The first derivative changes by roughly a second derivative times another h.',
            'The change of changes is therefore of order h². Divide by h² before taking the limit.',
          ],
          [
            [
              'Centered second derivative',
              String.raw`f''(x)=\lim_{h\to0}\frac{f(x+h)-2f(x)+f(x-h)}{h^2}`,
            ],
            ['For cosine', String.raw`f''(x)=-\cos x`],
          ],
        ),
        story(
          'A tiny numerator by itself says little.',
          [
            'The unscaled difference goes to zero even when the second derivative is not zero. Its normalized ratio carries the curvature information.',
            'For a quadratic the centered expression is exact at any nonzero h. For a general smooth function it is an approximation whose error depends on h.',
          ],
          [['Quadratic check', String.raw`\frac{(x+h)^2-2x^2+(x-h)^2}{h^2}=2`]],
        ),
      ],
      prediction: question(
        'What denominator normalizes a second difference over two equal steps?',
        [
          ['h', String.raw`h`],
          ['h squared', String.raw`h^2`],
          ['The function value', String.raw`f(x)`],
        ],
        1,
        'There is one h from each level of change, producing h².',
      ),
    },
  ],
  questions: [
    question(
      'Which is the third time derivative of position?',
      ['Velocity', 'Acceleration', 'Jerk'],
      2,
      'Position → velocity → acceleration → jerk.',
    ),
    question(
      'Does negative second derivative force a function value to be negative?',
      ['Yes', 'No; it describes local bending, not height', 'Only for polynomials'],
      1,
      'Height and the way slope changes are independent questions.',
    ),
  ],
  numeric: {
    prompt: 'Compute the centered second difference for f(x)=x² at x=1 with h=0.1.',
    formula: String.raw`\frac{1.1^2-2(1)^2+0.9^2}{0.1^2}`,
    answer: 2,
    tolerance: 1e-8,
    explanation: 'The numerator is 0.02 and h² is 0.01, so the result is 2.',
  },
  result: String.raw`\frac{0.02}{0.01}=2=f''(1)`,
  takeaway:
    'Higher derivatives track how local responses change. Keep the input scale and physical units at every level.',
};
export default createLesson(definition);
