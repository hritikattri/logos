import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MathText as M } from '../../components/Math';
import './recall.css';

export default function ChainRuleRecall() {
  return (
    <article className="pr-recall" id="lesson-content">
      <Link to="/lesson/combining-functions">← Back to lesson</Link>
      <p>
        <Link to="/lesson/combining-functions?part=article#revision">
          Both rules on the growing square →
        </Link>
      </p>
      <h1>The chain rule</h1>
      <p>
        If g is differentiable at x and f is differentiable at g(x), the derivative of their
        composition is
      </p>
      <M display tex={String.raw`\frac{d}{dx} f(g(x)) = f'(g(x))\,g'(x).`} />
      <h2>Why multiply?</h2>
      <p>
        In the lesson, you square x, then take the sine of that answer. Sine feels the change in the
        square. Its slope tells you the output change per unit of angle. You want output change per
        unit of x. The square’s slope converts between those two inputs.
      </p>
      <M
        display
        tex={String.raw`x\;\xrightarrow{\text{square}}\;u=x^2\;\xrightarrow{\text{sine}}\;y=\sin u`}
      />
      <ChainArgument />
      <Link to="/lesson/combining-functions?part=chain">Try the composing experiment →</Link>
    </article>
  );
}

export function ChainArgument({ guided = false }: { guided?: boolean }) {
  const [step, setStep] = useState(0.1);
  const du = 2 * step + step * step;
  const dy = Math.sin(1 + du) - Math.sin(1);
  const fmt = (value: number) => Number(value.toFixed(5));
  const [stage, setStage] = useState(guided ? 0 : 2);
  return (
    <>
      {!guided && <h3>Which movement reaches sine?</h3>}
      <p>
        Call the angle u = x² and the final output y = sin(u). Start at x = 1, so u = 1 radian. The
        buttons set h, the amount added to x. Follow one step, then try a shorter one.
      </p>
      <div className="pr-experiment">
        <div role="group" aria-label="Input increase">
          {[0.1, 0.01, 0.001].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={step === n}
              onClick={() => {
                setStep(n);
                setStage(guided ? 0 : 2);
              }}
            >
              h = {n}
            </button>
          ))}
        </div>
        <ol className="movement">
          <li>
            <small>Input x</small>
            <strong>1 → {fmt(1 + step)}</strong>
          </li>
          <li>
            <small>Square the input</small>
            <strong>{stage >= 1 ? '1 → ' + fmt(1 + du) : 'What reaches sine?'}</strong>
          </li>
          <li>
            <small>Take the sine</small>
            <strong>{stage >= 2 ? fmt(Math.sin(1)) + ' → ' + fmt(Math.sin(1 + du)) : '…'}</strong>
          </li>
        </ol>
        {stage < 2 && (
          <button type="button" onClick={() => setStage(stage + 1)}>
            {stage === 0 ? 'Follow the change through the square' : 'Pass that angle to sine'}
          </button>
        )}
        {stage === 2 && (
          <p aria-live="polite">
            The angle gained {fmt(du)} radians. Sine gained about {fmt(dy)}. Divide by the original
            input step of {step} to get an average rate of about {fmt(dy / step)}. You can also
            reproduce it in two pieces. Squaring supplies {fmt(du / step)} radians per unit of x.
            Sine supplies about {fmt(dy / du)} output units per radian. Multiply those rates and the
            radians cancel.
          </p>
        )}
      </div>
      <h3>Why the rates multiply</h3>
      <p>
        Δu is the angle change and Δy the output change. For a step with Δu ≠ 0, the two finite
        rates multiply exactly. The same Δu cancels:
      </p>
      <M
        display
        tex={String.raw`\frac{\Delta y}{h}=\frac{\Delta y}{\Delta u}\,\frac{\Delta u}{h}.`}
      />
      <p>
        As h approaches zero, the first rate approaches cos(u), the slope of sine at the angle it
        receives. The second approaches 2x, the slope of the square. Put u = x² into the first slope
        and keep the second as the multiplier.
      </p>
      {guided && (
        <p>
          For any differentiable pair with the same arrangement, the chain rule reads{' '}
          <M tex={String.raw`(f\circ g)'(x)=f'(g(x))\,g'(x)`} />. Here g is the square and f is
          sine.
        </p>
      )}
      <M display tex={String.raw`\frac{d}{dx}\sin(x^2)=\cos(x^2)\,2x.`} />
      <p>
        At x = 1 the rate is 2 cos(1) ≈ 1.08060. If the incoming angle is on a falling part of sine,
        a positive inner movement can produce a negative final change.
      </p>
      <details className="reading-proof">
        <summary>What if the intermediate change is zero?</summary>
        <p>
          Move x from −0.2 to 0.2. Squaring either endpoint gives 0.04, so the angle change Δu is
          zero. Sine receives the same angle twice and the output change is zero too. The split
          fraction is undefined for that step. The chain rule still applies when the inner function
          has a derivative at x and the outer function has a derivative at its input.
        </p>
      </details>
    </>
  );
}
