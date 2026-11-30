import { createLesson } from '../calculus-kit/Lesson';
import { colors, Dot } from '../calculus-kit/Chart';
import { control, question, readings, story } from '../calculus-kit/authoring';
import { circle, ladder } from '../calculus-kit/models';
import { nudge } from '../calculus-kit/state';
import type { Definition, Values } from '../calculus-kit/types';
function Circle({ values: v }: { values: Values }) {
  const m = circle(v.angle, nudge(v.zoom)),
    t = (v.angle * Math.PI) / 180;
  const X = (x: number) => 320 + 60 * x,
    Y = (y: number) => 175 - 60 * y;
  return (
    <svg
      className="ck-custom-diagram"
      viewBox="0 0 640 350"
      role="img"
      aria-label="A circle drawn with equal coordinate scales. Its radius is normal to the pink tangent, including a vertical tangent."
    >
      <path d="M125 175H515M320 20V330" stroke="#bdcfad" fill="none" />
      <circle cx="320" cy="175" r="120" fill="none" stroke={colors.teal} strokeWidth="2.5" />
      <line x1="320" y1="175" x2={X(m.x)} y2={Y(m.y)} stroke={colors.gold} strokeWidth="2" />
      <line
        x1={X(m.x - 1.2 * Math.sin(t))}
        y1={Y(m.y + 1.2 * Math.cos(t))}
        x2={X(m.x + 1.2 * Math.sin(t))}
        y2={Y(m.y - 1.2 * Math.cos(t))}
        stroke={colors.pink}
        strokeWidth="3"
      />
      <line
        x1={X(m.x)}
        y1={Y(m.y)}
        x2={X(m.x + m.dx)}
        y2={Y(m.y + m.dy)}
        stroke={colors.gold}
        strokeWidth="3"
      />
      <Dot x={X(m.x)} y={Y(m.y)} />
      <Dot x={X(m.x + m.dx)} y={Y(m.y + m.dy)} open />
      <text x="320" y="345" textAnchor="middle" className="small">
        Radius 2 · equal axis scales · pink tangent, gold radius/chord
      </text>
    </svg>
  );
}
function Ladder({ values: v }: { values: Values }) {
  const m = ladder(v.x, v.speed),
    X = (x: number) => 180 + 75 * x,
    Y = (y: number) => 285 - 75 * y;
  return (
    <svg
      className="ck-custom-diagram"
      viewBox="0 0 640 350"
      role="img"
      aria-label="A rigid three-unit rod with fixed displayed length. Blue and pink marks represent instantaneous endpoint velocities."
    >
      <path
        d={`M${X(0)} ${Y(3.3)}V${Y(0)}H${X(3.3)}`}
        fill="none"
        stroke={colors.ink}
        strokeWidth="2"
      />
      <line x1={X(0)} y1={Y(m.y)} x2={X(m.x)} y2={Y(0)} stroke={colors.gold} strokeWidth="7" />
      <line
        x1={X(m.x)}
        x2={X(m.x + 0.12 * m.vx)}
        y1={Y(0)}
        y2={Y(0)}
        stroke={colors.teal}
        strokeWidth="5"
      />
      <line
        x1={X(0)}
        x2={X(0)}
        y1={Y(m.y)}
        y2={Y(m.y + 0.12 * m.vy)}
        stroke={colors.pink}
        strokeWidth="5"
      />
      <Dot x={X(m.x)} y={Y(0)} />
      <Dot x={X(0)} y={Y(m.y)} color={colors.pink} />
      <text x={X(m.x / 2)} y="315" textAnchor="middle">
        x
      </text>
      <text x="155" y={Y(m.y / 2)} textAnchor="end">
        y
      </text>
      <text x="320" y="345" textAnchor="middle" className="small">
        Length 3 · equal coordinate scales · instantaneous velocity marks
      </text>
    </svg>
  );
}
export const definition: Definition = {
  id: 'implicit-differentiation',
  labs: [
    {
      id: 'constraint',
      title: 'Move on a level curve',
      description:
        'Change both coordinates without changing the constraint. Inspect upper and lower branches, then a vertical tangent.',
      formula: String.raw`x^2+y^2=4`,
      controls: [
        control('angle', 'Point angle (degrees)', 0, 360, 50),
        control('zoom', 'Shrink the angular step →', 0, 1000, 250, 1),
      ],
      presets: [
        { label: 'Horizontal tangent', values: { angle: 90 } },
        { label: 'Vertical tangent', values: { angle: 0 } },
        { label: 'Lower branch', values: { angle: 230 } },
      ],
      Diagram: Circle,
      measurements: (v) => {
        const m = circle(v.angle, nudge(v.zoom));
        return readings({
          x: m.x,
          y: m.y,
          'dy / dx': m.slope === null ? 'vertical tangent' : m.slope,
          'Exact constraint change': m.linearChange + m.remainder,
          'First-order residual': m.linearChange,
        });
      },
      domain:
        'Pink is the tangent; gold is the radius and finite chord. Both coordinate axes use the same scale. A finite chord is not the tangent.',
      stories: [
        story(
          'Neither coordinate has to be the global input.',
          [
            'A circle has two possible y values for most x values. That prevents one global y(x), but nearby branches can still have a slope.',
            'An allowed motion keeps x² + y² fixed. The two coordinate changes must compensate for each other.',
          ],
          [['The constraint', String.raw`F(x,y)=x^2+y^2-4=0`]],
        ),
        story(
          'Differentiate along the constraint.',
          [
            'Expanding the exact finite motion leaves two linear terms and two squared changes. In the tangent limit, the quadratic part disappears relative to the size of the step.',
            'On a differentiable branch y(x), the chain rule supplies the extra y′. This is differentiation of a relationship along a curve, not treating y as an unrelated constant.',
          ],
          [
            [
              'Exact finite accounting',
              String.raw`2x\Delta x+2y\Delta y+(\Delta x)^2+(\Delta y)^2=0`,
            ],
            [
              'Tangent relation',
              String.raw`2x+2y\frac{dy}{dx}=0\quad\Longrightarrow\quad y'=-\frac{x}{y}\ (y\ne0)`,
            ],
          ],
        ),
        story(
          'A division failure can reveal geometry.',
          [
            'At y = 0, the formula cannot divide by y. The circle still has a tangent: it is vertical. Locally x can be a function of y instead.',
            'For a general smooth constraint, the gradient is normal to the level curve when it is nonzero. If both partial derivatives vanish, this first-order test can be inconclusive.',
          ],
          [['General branch formula', String.raw`F_x+F_y y'=0,\qquad y'=-F_x/F_y\quad(F_y\ne0)`]],
          'The algebraic slope formula has a domain. An undefined slope is not automatically a missing tangent.',
        ),
      ],
      prediction: question(
        'At the top of this circle, what is the tangent slope?',
        ['Vertical', '0', '2'],
        1,
        'At (0,2), −x/y is zero. The tangent is horizontal.',
      ),
    },
    {
      id: 'rates',
      title: 'Link two rates through one constraint',
      description:
        'Slide a three-unit rod. Increasing the horizontal endpoint speed forces a compatible vertical speed.',
      formula: String.raw`x(t)^2+y(t)^2=9`,
      controls: [
        control('x', 'Floor distance x', 0.3, 2.95, 1.8),
        control('speed', 'Horizontal speed dx/dt', 0.1, 1, 0.5),
      ],
      Diagram: Ladder,
      measurements: (v) => {
        const m = ladder(v.x, v.speed);
        return readings({
          'Wall height y': m.y,
          'dx/dt': m.vx,
          'dy/dt': m.vy,
          'x·dx/dt + y·dy/dt': m.x * m.vx + m.y * m.vy,
        });
      },
      domain:
        'The rod has fixed length 3; x and y are positive. Velocity marks use a common display scale of 0.12 time units, not exact future endpoint positions. The model does not specify a physically realizable force or friction law.',
      stories: [
        story(
          'Now time is the common input.',
          [
            'The endpoint coordinates are both functions of time. Changing x forces y to change, because the rod cannot stretch.',
            'Compare two positions with the same horizontal speed. The vertical response is not constant.',
          ],
          [['Fixed length', String.raw`x(t)^2+y(t)^2=3^2`]],
        ),
        story(
          'Use the chain rule on both moving coordinates.',
          [
            'The derivative of the constant length-squared is zero. Each moving square contributes its coordinate times its coordinate rate.',
            'Solve for the unknown rate only where its coefficient is nonzero.',
          ],
          [
            ['Differentiate in time', String.raw`2x\dot x+2y\dot y=0`],
            ['The linked velocity', String.raw`\dot y=-\frac{x}{y}\dot x`],
          ],
        ),
        story(
          'A slope converts one rate into another.',
          [
            'The tangent slope dy/dx multiplies dx/dt to give dy/dt. This is the same local relationship viewed through a time parameter.',
            'As y becomes small, maintaining a fixed positive horizontal speed would demand a very large downward speed. The formula identifies the constraint, not a promise that a real rod can sustain it.',
          ],
          [['Two views of one motion', String.raw`\frac{dy}{dt}=\frac{dy}{dx}\frac{dx}{dt}`]],
        ),
      ],
      prediction: question(
        'With x and y positive, what sign does dy/dt have when dx/dt is positive?',
        ['Positive', 'Negative', 'Always zero'],
        1,
        'The vertical endpoint falls as the horizontal endpoint moves away: −(x/y)dx/dt is negative.',
      ),
    },
  ],
  questions: [
    question(
      'When differentiating y(x)² with respect to x, what appears?',
      [
        ['2y', '2y'],
        ['2y times y-prime', String.raw`2y\,y'`],
        ['y-prime squared', String.raw`(y')^2`],
      ],
      1,
      'The chain rule gives 2y·y′.',
    ),
    question(
      'Can −Fx/Fy always be used when Fy = 0?',
      ['Yes', 'No; examine the curve and another parameterization', 'Only if x is positive'],
      1,
      'Dividing by Fy requires Fy ≠ 0. A vertical tangent can still exist.',
    ),
  ],
  numeric: {
    prompt: 'For a three-unit rod, x = 1.8, y = 2.4, and dx/dt = 2/3. Find dy/dt.',
    answer: -0.5,
    tolerance: 1e-6,
    unit: 'length / time',
    explanation: 'The rate is −(1.8/2.4)(2/3) = −1/2.',
  },
  result: String.raw`\dot y=-\frac{1.8}{2.4}\frac23=-\frac12`,
  takeaway: 'A constraint links allowed motions. Its tangent relation links their rates.',
};
export default createLesson(definition);
