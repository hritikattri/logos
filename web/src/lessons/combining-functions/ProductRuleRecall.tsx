import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MathText as M } from '../../components/Math';
import { areaModel, fmt } from '../../components/learning/spatialMath';
import './recall.css';

export default function ProductRuleRecall() {
  useEffect(() => {
    if (location.hash === '#corner') document.getElementById('corner')?.scrollIntoView();
  }, []);
  return (
    <article className="pr-recall" id="lesson-content">
      <Link to="/lesson/combining-functions">← Back to lesson</Link>
      <p>
        <Link to="/lesson/combining-functions?part=article#revision">
          Both rules on the growing square →
        </Link>
      </p>
      <h1>The product rule</h1>
      <p>
        If two functions p and q are differentiable at a time t, their product is differentiable
        there too. Its derivative is the rate of the first factor times the current value of the
        second, plus the current value of the first times the rate of the second.
      </p>
      <p className="pr-rule">
        <M
          tex={String.raw`(pq)'(t)=\textcolor{#17695e}{p'(t)q(t)}+\textcolor{#865315}{p(t)q'(t)}`}
        />
      </p>
      <h2>Why it matters</h2>
      <p>
        Electrical power is voltage times current. Even if current holds steady, a rising voltage
        still raises power. Multiplying the two rates would predict zero. The product rule counts
        what changing voltage contributes at the present current, and what changing current
        contributes at the present voltage.
      </p>
      <h2>Why a rectangle?</h2>
      <p>
        A rectangle is what multiplication looks like when you lay out what you’re counting. Draw p
        columns of q unit squares and you can see the product pq. Add one column and you gain q
        squares. Add one row and you gain p. For a change smaller than one unit, the same picture
        works: the new strip can be as thin as you like.
      </p>
      <h2>Why watch for less time?</h2>
      <p>
        We want to know how fast the product is changing at this instant. Let both edges move for a
        time Δt. The area they add, divided by Δt, gives their average area gain per second. Shorten
        the observation and watch what happens to that rate. Each strip runs along an edge that
        already has length. The corner grows in both directions from zero, so its contribution per
        second shrinks toward zero. What remains is the height times the width’s speed, plus the
        width times the height’s speed. That’s the product rule.
      </p>
      <ProductArgument />
    </article>
  );
}

export function ProductArgument({ compact = false }: { compact?: boolean }) {
  const [seconds, setSeconds] = useState(1);
  const m = areaModel(seconds);
  const unit = 37,
    left = 42,
    base = 176,
    right = left + unit * m.p,
    top = base - unit * m.q;
  const dx = unit * m.dp,
    dy = unit * m.dq;
  const derivation = (
    <>
      <p>
        Over a short time Δt, the width gains Δp and the height gains Δq. Expand the new area and
        subtract the old rectangle.
      </p>
      <M
        display
        tex={String.raw`\begin{aligned}\Delta A &= (p+\Delta p)(q+\Delta q)-pq\\ &= \textcolor{#17695e}{q\,\Delta p}+\textcolor{#865315}{p\,\Delta q}+\textcolor{#984462}{\Delta p\,\Delta q}.\end{aligned}`}
      />
      <p>Divide all three pieces by Δt to get area gained per unit time.</p>
      <M
        display
        tex={String.raw`\frac{\Delta A}{\Delta t}=q\frac{\Delta p}{\Delta t}+p\frac{\Delta q}{\Delta t}+\frac{\Delta p}{\Delta t}\,\Delta q.`}
      />
      <p>
        <strong>Use the lesson’s 3-by-2 rectangle in that same line.</strong> The width grows by 1
        unit per second, so Δp = Δt. The height grows by 2 units per second, so Δq = 2Δt. For any
        positive observation time, the three terms become
      </p>
      <M
        display
        tex={String.raw`\begin{aligned}
          \frac{\Delta A}{\Delta t}
          &= \textcolor{#17695e}{2\frac{\Delta t}{\Delta t}}
          + \textcolor{#865315}{3\frac{2\Delta t}{\Delta t}}
          + \textcolor{#984462}{\frac{\Delta t}{\Delta t}(2\Delta t)}\\
          &= \textcolor{#17695e}{2} + \textcolor{#865315}{6} + \textcolor{#984462}{2\Delta t}.
        \end{aligned}`}
      />
      <p>
        Each strip’s area contains one factor of Δt. Dividing by time cancels it. The corner’s area
        contains two factors, so one remains. Only now shorten the observation: the strip rates stay
        at 2 and 6 while the corner’s rate approaches zero.
      </p>
      <p>
        As Δt approaches zero, the two side speeds approach p′ and q′. For differentiable sides, the
        corner term is a finite limiting speed times a height gain approaching zero. The two strip
        rates survive: <M tex="A'=qp'+pq'" />.
      </p>
      <p>
        For the rectangle above, the starting rate is{' '}
        <strong>2 × 1 + 3 × 2 = 8 square units per second</strong>.
      </p>
    </>
  );
  return (
    <>
      <section className="pr-picture" aria-label="Two moving edges and their shared corner">
        <svg
          viewBox="0 0 255 203"
          role="img"
          aria-label={`After ${seconds} seconds the right strip adds ${fmt(m.width)} square units, the top strip ${fmt(m.height)}, and the corner ${fmt(m.corner, 4)}.`}
        >
          <rect x={left} y={top} width={right - left} height={base - top} fill="#e0e4da" />
          <rect x={right} y={top} width={dx} height={base - top} fill="#459b90" />
          <rect x={left} y={top - dy} width={right - left} height={dy} fill="#d7a45d" />
          <rect x={right} y={top - dy} width={dx} height={dy} fill="#b65577" />
          <text x={(left + right) / 2} y={base + 18} textAnchor="middle">
            width p
          </text>
          <text transform={`translate(32 ${(top + base) / 2}) rotate(-90)`} textAnchor="middle">
            height q
          </text>
          <text x={(left + right) / 2} y={(top + base) / 2 + 4} textAnchor="middle">
            old area pq
          </text>
        </svg>
        <div className="pr-pieces">
          <p>
            <b>Right strip</b> The edge is <i>q</i> tall and moves right at speed <i>p′</i>. It adds{' '}
            <M tex="qp'" /> area per unit time.
          </p>
          <p>
            <b>Top strip</b> The edge is <i>p</i> wide and rises at speed <i>q′</i>. It adds{' '}
            <M tex="pq'" /> area per unit time.
          </p>
          <p>
            <b>Corner</b> Both its dimensions start at zero. Halve the watching time for constant
            edge speeds: its area quarters, so its area <em>per second</em> halves.
          </p>
        </div>
        <div className="pr-experiment">
          <p>
            {compact
              ? 'Observation time'
              : 'Start at 3 by 2. Width grows by 1 and height by 2 per second. Watch for'}
          </p>
          <div role="group" aria-label="Observation time">
            {[1, 0.1, 0.01].map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={seconds === t}
                onClick={() => setSeconds(t)}
              >
                {t} s
              </button>
            ))}
          </div>
          <p aria-live="polite">
            Area gained per second ={' '}
            <b>
              {fmt(m.width / seconds)} + {fmt(m.height / seconds)} + {fmt(m.corner / seconds)} ={' '}
              {fmt(m.total / seconds)}
            </b>
            . Only the corner’s contribution shrinks.
          </p>
        </div>
      </section>
      {compact && (
        <p>
          The right strip grows at 2 × 1 = 2 square units per second. The top strip grows at 3 × 2 =
          6. Only the corner needs both new lengths, so its area per second still carries a factor
          of time. As that interval shrinks, the starting rate approaches 2 + 6 = 8.
        </p>
      )}
      {compact ? (
        <details className="reading-proof">
          <summary>Trace the algebra for the two strips and corner</summary>
          {derivation}
        </details>
      ) : (
        <>
          <h3 id="corner">Why does the corner disappear?</h3>
          {derivation}
        </>
      )}
    </>
  );
}
