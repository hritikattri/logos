import { createLesson } from '../calculus-kit/Lesson';
import { Area, Chart, colors, Dot } from '../calculus-kit/Chart';
import { control, question, readings, story } from '../calculus-kit/authoring';
import { average, signedAverage } from '../calculus-kit/models';
import type { Definition, Values } from '../calculus-kit/types';
function Flatten({ values: v }: { values: Values }) {
  const m = average(v.a, v.width);
  return (
    <div className="ck-diagram-group">
      <Chart
        title="The average-height rectangle has the same area as the quadratic over the selected interval."
        xlim={[-1.2, 3.2]}
        ylim={[0, 11]}
        curves={[{ fn: (x) => x * x }]}
      >
        {(s) => (
          <>
            <Area fn={(x) => x * x} from={m.a} to={m.b} scale={s} />
            <rect
              x={s.x(m.a)}
              y={s.y(m.mean)}
              width={s.x(m.b) - s.x(m.a)}
              height={s.y(0) - s.y(m.mean)}
              fill={colors.gold}
              fillOpacity=".16"
              stroke={colors.gold}
            />
          </>
        )}
      </Chart>
      <Chart
        title="The secant slope of the antiderivative equals the average height of the original function."
        xlim={[-1.2, 3.2]}
        ylim={[-1, 12]}
        curves={[{ fn: (x) => x ** 3 / 3 }]}
        yLabel="F(x) = x³/3"
      >
        {(s) => (
          <>
            <line
              x1={s.x(m.a)}
              y1={s.y(m.a ** 3 / 3)}
              x2={s.x(m.b)}
              y2={s.y(m.b ** 3 / 3)}
              stroke={colors.gold}
              strokeWidth="3"
            />
            <Dot x={s.x(m.a)} y={s.y(m.a ** 3 / 3)} />
            <Dot x={s.x(m.b)} y={s.y(m.b ** 3 / 3)} />
          </>
        )}
      </Chart>
    </div>
  );
}
function Signed({ values: v }: { values: Values }) {
  const m = signedAverage(v.center, v.width);
  return (
    <Chart
      title="Positive and negative areas can cancel while their geometric areas remain nonzero."
      xlim={[-2.2, 2.2]}
      ylim={[-2.2, 2.2]}
      curves={[{ fn: (x) => x }]}
    >
      {(s) => (
        <>
          {m.a < 0 && (
            <Area fn={(x) => x} from={m.a} to={Math.min(m.b, 0)} scale={s} color={colors.pink} />
          )}
          {m.b > 0 && <Area fn={(x) => x} from={Math.max(m.a, 0)} to={m.b} scale={s} />}
          <line
            x1={s.x(m.a)}
            x2={s.x(m.b)}
            y1={s.y(m.mean)}
            y2={s.y(m.mean)}
            stroke={colors.gold}
            strokeWidth="3"
          />
        </>
      )}
    </Chart>
  );
}
export const definition: Definition = {
  id: 'area-and-slope',
  labs: [
    {
      id: 'average',
      title: 'Flatten the area, then read the secant',
      description:
        'One number appears twice: as the uniform average height and as an antiderivative’s secant slope.',
      formula: String.raw`f_{\rm avg}=\frac1{b-a}\int_a^b f(x)\,dx`,
      controls: [
        control('a', 'Left endpoint a', -1, 1, 0),
        control('width', 'Interval width b − a', 0.2, 2, 1.5),
      ],
      Diagram: Flatten,
      measurements: (v) => {
        const m = average(v.a, v.width);
        return readings({
          'Right endpoint b': m.b,
          'Signed area': m.area,
          'Average height': m.mean,
          'Antiderivative secant slope': m.secant,
        });
      },
      domain:
        'The upper graph is f = x² and its equal-area rectangle. The lower graph is F = x³/3 with a secant. Each graph has its own labeled vertical quantity. The averaging is uniform in x.',
      stories: [
        story(
          'Area divided by width produces an average height.',
          [
            'A flat rectangle with the same width and signed area must have height equal to area divided by width. It need not match the function at the midpoint.',
            'Move the endpoints. The matching rectangle and antiderivative secant respond together.',
          ],
          [['Average of a continuous function', String.raw`f_{\rm avg}(b-a)=\int_a^b f(x)dx`]],
        ),
        story(
          'Replace area by a change in an antiderivative.',
          [
            'If F′ = f, then the signed area is F(b)−F(a). Dividing by b−a produces exactly the slope of the line between the endpoint values of F.',
            'The average height of f is therefore the average slope of its antiderivative over the interval.',
          ],
          [
            ['Two descriptions of the same number', String.raw`f_{\rm avg}=\frac{F(b)-F(a)}{b-a}`],
            ['Quadratic example', String.raw`f_{\rm avg}=\frac{a^2+ab+b^2}{3}\quad(f=x^2)`],
          ],
        ),
        story(
          'A shrinking average becomes a local height.',
          [
            'As b approaches a, continuity makes the average of f on the shrinking interval approach f(a).',
            'The antiderivative’s secant slope simultaneously approaches F′(a). The fundamental theorem identifies those two limits.',
          ],
          [['Local agreement', String.raw`\lim_{b\to a}\frac1{b-a}\int_a^b f(x)dx=f(a)=F'(a)`]],
          'An interval average is not generally the average of its two endpoint heights.',
        ),
      ],
      prediction: question(
        'For a nonlinear function, must the average height equal the average of the two endpoint heights?',
        ['Yes', 'No; the whole interval matters', 'Only if the interval is short'],
        1,
        'Endpoint averaging is exact for an affine function, but not for every curved function.',
      ),
    },
    {
      id: 'signed',
      title: 'Keep the sign when you flatten',
      description:
        'Slide an interval across the origin. Net area and total geometric area answer different questions.',
      formula: String.raw`f(x)=x,\qquad F(x)=x^2/2`,
      controls: [
        control('center', 'Interval center', -1, 1, 0),
        control('width', 'Interval width', 0.2, 2, 2),
      ],
      presets: [
        { label: 'Symmetric cancellation', values: { center: 0, width: 2 } },
        { label: 'Mostly positive values', values: { center: 0.8, width: 1 } },
      ],
      Diagram: Signed,
      measurements: (v) => {
        const m = signedAverage(v.center, v.width);
        return readings({
          a: m.a,
          b: m.b,
          'Signed integral': m.signed,
          'Total geometric area': m.total,
          'Signed average': m.mean,
        });
      },
      domain:
        'Pink is below the axis and subtracts from the integral. The gold horizontal segment is the signed mean. A zero average need not mean zero values throughout.',
      stories: [
        story(
          'An average can be zero without everything being zero.',
          [
            'For an interval symmetric about zero, the negative and positive parts of f(x) = x cancel.',
            'Flattening the signed area gives height zero, even though the total geometric area is positive.',
          ],
          [['Two areas', String.raw`\int_{-1}^{1}x\,dx=0,\qquad\int_{-1}^{1}|x|\,dx=1`]],
        ),
        story(
          'The antiderivative explains the cancellation.',
          [
            'F(−1) and F(1) are equal, so the secant rise is zero. A horizontal secant does not imply that every tangent between the endpoints is horizontal.',
            'For a general interval [a,b], the average of x is its center.',
          ],
          [['Mean of a linear function', String.raw`\frac1{b-a}\int_a^b x\,dx=\frac{a+b}{2}`]],
        ),
        story(
          'Choose the quantity before doing the integral.',
          [
            'Mean signed velocity is net displacement divided by elapsed time. Mean speed uses absolute velocity and is a different number.',
            'The same distinction appears whenever a signed contribution can cancel another. Decide whether cancellation is part of the question.',
          ],
          [
            [
              'Signed versus magnitude averages',
              String.raw`\frac1{b-a}\int_a^b f\quad\text{versus}\quad\frac1{b-a}\int_a^b|f|`,
            ],
          ],
        ),
      ],
      prediction: question(
        'If the integral average of f is zero, must f(x) be zero at every point?',
        ['Yes', 'No; signed contributions may cancel', 'Only for continuous functions'],
        1,
        'A continuous function such as f(x)=x on [−1,1] has zero mean but is not identically zero.',
      ),
    },
  ],
  questions: [
    question(
      'Which graph supplies the secant whose slope equals the mean of f?',
      ['The antiderivative F, where F′ = f', 'The original f in every case', 'The graph of f²'],
      0,
      'The integral is a change in F, so the mean is its secant slope.',
    ),
    question(
      'What additional operation turns a definite integral into a uniform average?',
      ['Multiply by width', 'Divide by interval width', 'Take the absolute value'],
      1,
      'Average height is signed area divided by width.',
    ),
  ],
  numeric: {
    prompt: 'Find the uniform average of x² on the interval [0,3].',
    answer: 3,
    tolerance: 1e-8,
    explanation: 'The area is 9 and the width is 3, so the mean is 3.',
  },
  result: String.raw`\frac13\int_0^3x^2dx=\frac{9}{3}=3`,
  takeaway:
    'Average height, accumulated change, and antiderivative secant slope describe the same signed total in different ways.',
};
export default createLesson(definition);
