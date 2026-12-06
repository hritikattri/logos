import { useSavedFrame } from '../../components/lesson/Navigation';
import { MathText as M } from '../../components/Math';

const steps = [0.1, 0.01, 0.001, 0.5];
const rounded = (n: number, places = 5) => String(Number(n.toFixed(places)));
const beforeSine = Math.sin(1);
const beforeTotal = 1 + beforeSine;
// Both bars use the same ruler, even when the reader changes the step.
const scaleEnd = 1.5 ** 2 + Math.sin(1.5);
const width = (value: number) => (100 * value) / scaleEnd + '%';

export function SumArgument() {
  const [index, choose] = useSavedFrame('sum-input-step', steps.length);
  const step = steps[index];
  const format = (n: number) => rounded(n, step < 0.1 ? 8 : 5);
  const after = 1 + step;
  const square = after ** 2,
    sine = Math.sin(after),
    total = square + sine;
  const squareGain = square - 1,
    sineGain = sine - beforeSine,
    gain = total - beforeTotal;
  const squareRate = squareGain / step,
    sineRate = sineGain / step;
  return (
    <section data-review-passage className="sum-argument">
      <h2 data-chapter id="adding">
        Why can we add two derivatives?
      </h2>
      <p>
        Suppose you already know how fast <M tex="x^2" /> changes and how fast{' '}
        <M tex={String.raw`\sin x`} /> changes. Can you use those two speeds to find how fast their
        sum changes? First put speed aside. Move x once and count what the sum gains.
      </p>
      <h3>Count the same gain two ways</h3>
      <p>
        Start at x = 1. Square it and take its sine, then add the answers. The two lengths below
        represent those two numbers. Laid end to end, they reach their sum. Both rows start at zero
        and use the same scale.
      </p>
      <div className="sum-measure">
        <div role="group" aria-label="Increase in x" className="sum-step">
          <span>Increase x by</span>
          {[0.5, 0.1, 0.01, 0.001].map((n) => (
            <button
              type="button"
              key={n}
              aria-pressed={n === step}
              onClick={() => choose(steps.indexOf(n))}
            >
              {n}
            </button>
          ))}
        </div>
        <figure aria-label="Before and after adding the square and sine">
          <figcaption>
            <span className="sum-key-square">Square</span> +{' '}
            <span className="sum-key-sine">sine</span> = total length
          </figcaption>
          {[
            [1, 1, beforeSine],
            [after, square, sine],
          ].map(([x, a, b], i) => (
            <div className="sum-row" key={i}>
              <p>
                <strong>
                  {i === 0 ? 'Before' : 'After'} · x = {format(x)}
                </strong>
                <span>
                  {format(a)} + {format(b)} ≈ <b>{format(a + b)}</b>
                </span>
              </p>
              <div className="sum-ruler" aria-hidden="true">
                <i style={{ width: width(a) }} />
                <i style={{ width: width(b) }} />
                <i className="sum-old-end" style={{ left: width(beforeTotal) }} />
              </div>
            </div>
          ))}
          <p className="sum-note">
            The dotted mark is the old total. The distance the new bar extends past it is the gain.
            Use radians on a calculator. The displayed decimals are rounded after each calculation.
          </p>
        </figure>
        <p>
          <strong>Compare the totals.</strong> After minus before gives {format(total)} −{' '}
          {format(beforeTotal)} ≈ <b>{format(gain)}</b>.
        </p>
        <p>
          <strong>Compare the pieces.</strong> The square gained {format(square)} − 1 ={' '}
          {format(squareGain)}. Sine gained about {format(sine)} − {format(beforeSine)} ≈{' '}
          {format(sineGain)}. Adding them gives {format(squareGain)} + {format(sineGain)} ≈{' '}
          <b>{format(gain)}</b>.
        </p>
      </div>
      <p>
        Why did the two counts agree? Each new piece consists of its old length plus its gain. When
        you subtract the old total, both old lengths cancel. Only the two gains are left.
      </p>
      <h3>Turn that gain into a rate</h3>
      <p>
        The total gained about {format(gain)} while x moved {step}. Dividing by {step} tells us the
        gain <em>per unit of x</em> over that step. The square and sine both experienced that very
        same step, so we can divide each of their gains by {step} too.
      </p>
      <dl className="sum-rates" aria-label="Average rates over the selected input step">
        <div>
          <dt>Square</dt>
          <dd>
            {format(squareGain)} ÷ {step} = <b>{rounded(squareRate)}</b>
          </dd>
        </div>
        <div>
          <dt>Sine</dt>
          <dd>
            {format(sineGain)} ÷ {step} ≈ <b>{rounded(sineRate)}</b>
          </dd>
        </div>
        <div>
          <dt>Total</dt>
          <dd>
            {rounded(squareRate)} + {rounded(sineRate)} ≈ <b>{rounded(gain / step)}</b>
          </dd>
        </div>
      </dl>
      <p>
        Choose a shorter step above. The bars nearly coincide because the gains get smaller. The
        rates tell a different story. At x = 1 the square’s rate approaches 2, and sine’s approaches
        cos(1), about 0.54030. Their sum approaches 2.54030. That is the slope at the starting
        point.
      </p>
      <p>
        Nothing in the counting depended on starting at 1. At any x, the square has slope 2x and
        sine has slope cos(x). Adding gives
      </p>
      <M display tex={String.raw`\frac{d}{dx}(x^2+\sin x)=2x+\cos x.`} />
      <p>
        <strong>The sum rule.</strong> For any two functions p and q that have derivatives at x,{' '}
        <M tex={String.raw`(p+q)'(x)=p'(x)+q'(x)`} />. A decrease counts as a negative gain, so the
        same reasoning also covers two changes in opposite directions.
      </p>
    </section>
  );
}
