import { createLesson } from '../calculus-kit/Lesson';
import { Area, Chart, colors } from '../calculus-kit/Chart';
import { control, question, readings, story } from '../calculus-kit/authoring';
import { factorial, geometricArea, integratedPower } from '../calculus-kit/models';
import type { Definition, Values } from '../calculus-kit/types';
function Pieces({ values: v }: { values: Values }) {
  const a = v.a,
    h = v.h,
    height = 1 + a + a * a,
    slope = 1 + 2 * a;
  return (
    <Chart
      title="Added accumulated area splits into a starting-height rectangle, a signed tangent triangle, and a curved remainder."
      xlim={[-1.2, 2.2]}
      ylim={[-0.3, 8.5]}
      curves={[
        { fn: (x) => 1 + x + x * x },
        { fn: (x) => height + slope * (x - a), from: a, to: a + h, color: colors.gold, dash: true },
      ]}
      yLabel="rate F′(x)"
    >
      {(s) => (
        <>
          <rect
            x={s.x(a)}
            y={s.y(height)}
            width={s.x(a + h) - s.x(a)}
            height={s.y(0) - s.y(height)}
            fill={colors.teal}
            opacity=".17"
          />
          <polygon
            points={`${s.x(a)},${s.y(height)} ${s.x(a + h)},${s.y(height)} ${s.x(a + h)},${s.y(height + slope * h)}`}
            fill={slope < 0 ? colors.pink : colors.gold}
            opacity=".35"
          />
          <path
            d={
              Array.from({ length: 101 }, (_, i) => {
                const x = a + (h * i) / 100;
                return `${i ? 'L' : 'M'}${s.x(x)},${s.y(1 + x + x * x)}`;
              }).join(' ') + `L${s.x(a + h)},${s.y(height + slope * h)} L${s.x(a)},${s.y(height)} Z`
            }
            fill={colors.pink}
            opacity=".2"
          />
        </>
      )}
    </Chart>
  );
}
function Factorials({ values: v }: { values: Values }) {
  const fn = (t: number) => t ** (v.order - 1) / factorial(v.order - 1),
    top = fn(v.h) * 1.2 || 1;
  return (
    <Chart
      title="Integrating the previous power divides its coefficient by the next integer; repeated integrations generate factorials."
      xlim={[0, v.h]}
      ylim={[0, top]}
      curves={[{ fn }]}
      xLabel="input h"
      yLabel="previous integrated power"
    >
      {(s) => (
        <>
          <Area fn={fn} from={0} to={v.h} scale={s} />
          <rect
            x={s.x(0)}
            y={s.y(fn(v.h))}
            width={s.x(v.h) - s.x(0)}
            height={s.y(0) - s.y(fn(v.h))}
            fill="none"
            stroke={colors.gold}
            strokeWidth="2"
          />
        </>
      )}
    </Chart>
  );
}
export const definition: Definition = {
  id: 'taylor-series-geometric-view',
  labs: [
    {
      id: 'pieces',
      title: 'Point to the rectangle and the triangle',
      description:
        'Approximate a changing accumulated area by integrating the tangent of its rate. Then inspect the exact missing piece.',
      formula: String.raw`F'(x)=1+x+x^2`,
      controls: [
        control('a', 'Starting input a', -1, 1, 0),
        control('h', 'Positive interval width h', 0.02, 1, 0.6),
      ],
      presets: [
        { label: 'A negative triangle correction', values: { a: -1 } },
        { label: 'Shrink the remainder', values: { h: 0.1 } },
      ],
      Diagram: Pieces,
      measurements: (v) => {
        const m = geometricArea(v.a, v.h);
        return readings({
          'Rectangle F′(a)h': m.rectangle,
          'Signed triangle F″(a)h²/2': m.triangle,
          'Exact curved remainder h³/3': m.remainder,
          'Exact added area': m.delta,
          'Rectangle + triangle': m.rectangle + m.triangle,
        });
      },
      domain:
        'This is the rate graph F′, not the accumulated function F. The rectangle is teal, the signed triangle gold or pink, and the curved gap pink. Width h is positive; a negative triangle subtracts.',
      stories: [
        story(
          'Approximate the change in an area function.',
          [
            'The graph supplies F′. The accumulated change in F from a to a+h is the area under this rate graph over that short interval.',
            'A starting-height rectangle supplies F′(a)h. If the rate itself is changing, its tangent adds or subtracts a triangle.',
          ],
          [['The accumulated change', String.raw`F(a+h)-F(a)=\int_a^{a+h}F'(x)\,dx`]],
        ),
        story(
          'Integrating a local line produces a quadratic term.',
          [
            'The tangent to F′ has height F′(a)+F″(a)(x−a). Its area is a rectangle plus a triangle with base h and signed height F″(a)h.',
            'For this polynomial rate, the curved remainder is exactly h³/3. No approximation is hidden in the displayed accounting.',
          ],
          [
            ['Second-order approximation', String.raw`F(a+h)\approx F(a)+F'(a)h+\frac{F''(a)}2h^2`],
            [
              'Exact for this rate',
              String.raw`\Delta F=(1+a+a^2)h+\frac{1+2a}{2}h^2+\frac{h^3}{3}`,
            ],
          ],
        ),
        story(
          'The factorial has a geometric origin.',
          [
            'The factor 1/2 is the area of the triangle, not a decorative coefficient. Integrating higher powers similarly introduces divisions by 3, 4, and so on.',
            'A higher-order approximation uses information about how the rate changes. The remainder still matters for a finite h.',
          ],
          [['Orders of the pieces', String.raw`O(h),\qquad O(h^2),\qquad O(h^3)`]],
          'Do not mistake this rate graph for F itself. Its height is F′ and its tangent slope is F″.',
        ),
      ],
      prediction: question(
        'Which derivative is the slope of the rate graph F′?',
        ['F', 'F′', 'F″'],
        2,
        'Differentiating F′ gives F″, which sets the triangle’s signed height.',
      ),
    },
    {
      id: 'factorial',
      title: 'Integrate a constant again and again',
      description:
        'Repeated accumulation makes the factorial coefficients appear one division at a time.',
      formula: String.raw`I_n(h)=\frac{h^n}{n!}`,
      controls: [
        control('order', 'Number of integrations n', 1, 6, 2, 1),
        control('h', 'Upper endpoint h', 0.1, 2, 1),
      ],
      Diagram: Factorials,
      measurements: (v) => {
        const m = integratedPower(v.h, v.order);
        return readings({
          'Integrated value hⁿ/n!': m.value,
          'Endpoint-height rectangle': m.rectangle,
          'Area / rectangle': m.ratio,
          'n!': factorial(v.order),
        });
      },
      domain:
        'The curve is t^(n−1)/(n−1)!, and its integral from 0 to h is hⁿ/n!. For n=2 the gap is triangular; higher orders have curved tops. Axes rescale to the selected interval.',
      stories: [
        story(
          'Start with a rate of one.',
          [
            'Integrating a constant rate 1 from 0 to h gives h. Treat that accumulated quantity as a new rate and integrate again.',
            'The second picture is a triangle of area h²/2. Later pictures accumulate increasingly curved powers.',
          ],
          [['A recurrence of areas', String.raw`I_0(h)=1,\qquad I_n(h)=\int_0^h I_{n-1}(t)dt`]],
        ),
        story(
          'Each new integral divides by one more integer.',
          [
            'Integrating t^(n−1) produces h^n/n. The previous integrations have already supplied the remaining factors in the factorial.',
            'The endpoint rectangle has n times the actual area for this particular power curve.',
          ],
          [['Inductive step', String.raw`\int_0^h\frac{t^{n-1}}{(n-1)!}dt=\frac{h^n}{n!}`]],
        ),
        story(
          'Taylor coefficients reverse repeated differentiation.',
          [
            'Repeated differentiation multiplies a power by descending integers. Repeated integration divides by ascending integers.',
            'Those are compatible explanations for the same factorial coefficients: one local algebraic, the other accumulated and geometric.',
          ],
          [['The coefficient pattern', String.raw`\frac{f^{(n)}(a)}{n!}(x-a)^n`]],
        ),
      ],
      prediction: question(
        'What is the third repeated integral of the constant 1, with every lower endpoint zero?',
        [
          ['h³', String.raw`h^3`],
          ['h³/3', String.raw`h^3/3`],
          ['h³/6', String.raw`h^3/6`],
        ],
        2,
        'The successive divisions are by 1, 2, and 3, giving h³/3! = h³/6.',
      ),
    },
  ],
  questions: [
    question(
      'A negative F″(a) gives what sign for the triangle correction when h > 0?',
      ['Negative', 'Positive', 'Always zero'],
      0,
      'The signed height F″(a)h is negative, so the triangle subtracts.',
    ),
    question(
      'Is rectangle plus triangle always the exact added area for a curved rate?',
      ['Yes', 'No; a remainder can remain', 'Only if h is small enough'],
      1,
      'A finite curved rate generally differs from its tangent. The displayed quadratic rate has an explicit cubic remainder.',
    ),
  ],
  numeric: {
    prompt:
      'The rate is F′(x)=1+x+x². Starting at a=0, find the triangle correction alone for h=0.2.',
    answer: 0.02,
    tolerance: 1e-8,
    explanation: 'F″(0)=1, so the triangle is (1/2)(0.2)² = 0.02.',
  },
  result: String.raw`\frac12F''(0)h^2=\frac12(0.2)^2=0.02`,
  takeaway:
    'Taylor’s first corrections can be read as accumulated rectangles and signed triangles. Further accumulation generates factorials.',
};
export default createLesson(definition);
