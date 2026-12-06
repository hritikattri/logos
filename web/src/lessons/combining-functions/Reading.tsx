import { useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { MathText as M } from '../../components/Math';
import {
  FramePicker,
  useLessonNavigation,
  useSavedFrame,
} from '../../components/lesson/Navigation';
import { SumArgument } from './SumArgument';
import { GrowthFigure } from './GrowthFigure';
import { squareGrowth, decimal as n } from './squareGrowth';
import './recall.css';

const frames = [
  'The question',
  'Count the new area',
  'Shorten the measurement',
  'Rewind with a ruler',
  'Both rules at a glance',
  'Try the idea',
];
const learnerQuestions = [
  'What do we want to measure, and why compare two areas?',
  'How can I account for the added area and check it another way?',
  'Why do the strip rates stay constant while the corner rate shrinks?',
  'What does the ruler measure and what would I need to learn from a clock?',
  'How do counting strips and following side length lead to the same instantaneous area rate?',
  'How can I predict the effect of doubling the starting side, and identify the input that reaches sine?',
];
const intervals = [0.1, 0.05, 0.025];
const path = '/lesson/combining-functions?part=article';

export default function Reading() {
  const [saved, save] = useSavedFrame('square-story', frames.length);
  const [interval, setInterval] = useSavedFrame('square-interval', intervals.length);
  const [held, hold] = useSavedFrame('square-height-held', 2);
  const [clock, showClock] = useSavedFrame('square-clock', 2);
  const [prediction, predict] = useSavedFrame('square-prediction', 4);
  const [angle, answer] = useSavedFrame('square-transfer', 4);
  const loc = useLocation(),
    navigate = useNavigate();
  const warmup = loc.hash === '#adding',
    frame = loc.hash === '#revision' ? 4 : saved;
  const article = useRef<HTMLElement>(null);
  useEffect(() => {
    if (loc.hash) article.current?.scrollIntoView({ block: 'start' });
  }, [loc.hash]);
  function go(i: number) {
    save(i);
    if (loc.hash) navigate(path, { replace: true });
    requestAnimationFrame(() => article.current?.scrollIntoView({ block: 'start' }));
  }
  useLessonNavigation(
    {
      index: warmup ? 0 : frame,
      total: warmup ? 1 : frames.length,
      title: warmup ? 'Adding two changes' : frames[frame],
      back: !warmup && frame > 0 ? () => go(frame - 1) : undefined,
      next: !warmup && frame < frames.length - 1 ? () => go(frame + 1) : undefined,
    },
    2,
  );
  if (warmup)
    return (
      <article ref={article} className="pr-recall combining-reading">
        <Link to={path}>← Return to the growing square</Link>
        <SumArgument />
      </article>
    );
  const fixed = frame === 2 && !!held;
  const t = frame === 2 || frame === 3 ? intervals[interval] : 0.1;
  const m = squareGrowth(t, fixed);
  function timeButtons() {
    return (
      <div role="group" aria-label="Observation interval" className="rule-choices">
        {intervals.map((s, i) => (
          <button key={s} aria-pressed={s === t} onClick={() => setInterval(i)}>
            {s} s
          </button>
        ))}
      </div>
    );
  }
  return (
    <article
      ref={article}
      className="pr-recall square-reading"
      data-review-example={
        frame === 1
          ? 'square-pieces'
          : frame === 3 && clock && t === 0.1
            ? 'square-clock'
            : undefined
      }
      data-review-question={
        frame === 3 && clock
          ? 'How can I measure the same area gain per centimetre and per second? Reconstruct the speed from the two instruments, why the rates multiply, and why the area per centimetre approaches six.'
          : learnerQuestions[frame]
      }
    >
      <FramePicker titles={frames} index={frame} onChange={go} />
      <h2>
        {
          [
            'How fast is this square gaining area?',
            'Where did the extra area appear?',
            'What survives in a shorter interval?',
            'Can a ruler tell you the rate per second?',
            'One square, two ways to find its rate',
            'What if the square were twice as wide?',
          ][frame]
        }
      </h2>
      {frame === 0 && (
        <p>
          Freeze a square when its side is 3 cm long. The side length is increasing steadily by 2 cm
          every second. How many <em>square</em> centimetres per second is it gaining at this
          instant?
        </p>
      )}
      {frame === 1 && (
        <p>
          Watch for one tenth of a second. At 2 cm per second each side gains 2 × 0.1 = 0.2 cm. Keep
          the bottom and left edges in place. Everything outside the old outline is new area.
        </p>
      )}
      {frame === 2 && (
        <p>
          The average includes a little time when the square is already bigger. To find its speed at
          the start, watch the same square for half as long. Which pieces still add area at the same
          rate?
        </p>
      )}
      {frame === 3 && (
        <p>
          Rewind to the same 3 cm square, growing equally in both directions. Cover the clock. You
          can still measure how much area each centimetre of side growth buys you. What extra
          measurement would turn that into area gained per second?
        </p>
      )}
      {frame === 4 && (
        <p>
          A 3 cm square grows at 2 cm per second along each dimension. At this instant its area is
          growing at <strong>12 cm²/s</strong>.
        </p>
      )}
      {frame === 5 && (
        <p>
          Start with sides of 6 cm. Each side still grows at 2 cm per second. Before calculating,
          picture the strips swept out in the same short time. What changes about them?
        </p>
      )}
      <div className="square-bench">
        <GrowthFigure model={frame === 5 ? squareGrowth(0.1, false, 6) : m} before={frame === 0} />
        <div className="square-readout">
          {frame === 0 && (
            <>
              <h3>How could you measure it?</h3>
              <p>
                Start with the area you know, 3 × 3 = 9 cm². Let a little time pass and measure
                again. The extra area divided by elapsed time gives an average rate. Shortening that
                interval will tell us the rate right now.
              </p>
              <button onClick={() => go(1)}>Watch 0.1 seconds</button>
            </>
          )}
          {frame === 1 && (
            <>
              <h3>Count what each edge swept out</h3>
              <dl className="square-pieces">
                <dt>Right strip</dt>
                <dd>3 × 0.2 = 0.6 cm²</dd>
                <dt>Top strip</dt>
                <dd>3 × 0.2 = 0.6 cm²</dd>
                <dt>Corner</dt>
                <dd>0.2 × 0.2 = 0.04 cm²</dd>
              </dl>
              <p>
                The two strips run along old edges. The little corner is beyond <em>both</em> old
                edges, so neither strip includes it.
              </p>
            </>
          )}
          {frame === 2 && (
            <>
              <h3>Watch from time zero</h3>
              {timeButtons()}
              <button aria-pressed={fixed} onClick={() => hold(fixed ? 0 : 1)}>
                {fixed ? 'Release the height' : 'Hold the height fixed'}
              </button>
              <dl className="square-pieces" aria-live="polite">
                {[
                  ['Right strip', m.right],
                  ['Top strip', m.top],
                  ['Corner', m.corner],
                ].map(([label, area]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>
                      {n(Number(area))} cm² ÷ {t} s = <strong>{n(Number(area) / t)} cm²/s</strong>
                    </dd>
                  </div>
                ))}
              </dl>
              <p>
                Average area gain = <b data-rate>{n(m.rate)}</b> cm²/s.
              </p>
            </>
          )}
          {frame === 3 && (
            <>
              <h3>Read the ruler</h3>
              <p>
                The ruler shows the side growing from 3 to {n(3 + m.dx)} cm. Square those two
                lengths to get the areas. The square gained {n(9 + m.gain)} − 9 = {n(m.gain)} cm²
                while its side gained {n(m.dx)} cm.
              </p>
              <p>
                Divide the area gain by the side gain. That gives{' '}
                <strong>
                  {n(m.gain)} ÷ {n(m.dx)} = {n(m.areaPerCm)} cm² per centimetre
                </strong>{' '}
                over this movement. How long did the movement take?
              </p>
              <button
                data-review-action={clock ? undefined : 1}
                aria-pressed={!!clock}
                onClick={() => showClock(clock ? 0 : 1)}
              >
                {clock ? 'Cover the clock' : 'Uncover the clock'}
              </button>
              {!!clock && (
                <div aria-live="polite">
                  {timeButtons()}
                  <p className="lesson-live-explanation">
                    The clock shows {t} seconds. Now divide the <em>same area gain</em> by elapsed
                    time: {n(m.gain)} ÷ {t} = <b>{n(m.rate)} cm²/s</b>. The ruler and clock together
                    give the side’s speed: {n(m.dx)} cm ÷ {t} s = 2 cm/s. Multiply area per
                    centimetre by centimetres per second and the centimetres cancel. That gives{' '}
                    <strong>
                      {n(m.areaPerCm)} × 2 = <span data-rate>{n(m.rate)}</span> cm²/s
                    </strong>
                    , exactly the rate we just measured directly.
                  </p>
                </div>
              )}
            </>
          )}
          {frame === 4 && (
            <>
              <h3>Which pieces add area?</h3>
              <p>
                Each strip runs along 3 cm and grows 2 cm thicker per second, contributing 6 cm²/s.
                Halve the time and the corner halves in both directions. Its area quarters, so its
                area per second halves. At the starting instant the strip rates give 6 + 6 = 12
                cm²/s.
              </p>
              <h3>Through which quantity does time change area?</h3>
              <p>
                Time changes side length. Side length changes area. Multiply 6 cm² per cm by 2 cm/s
                to get 12.
              </p>
            </>
          )}
          {frame === 5 && (
            <>
              <h3>Predict the starting area rate</h3>
              <div className="rule-choices">
                {['12 cm²/s', '24 cm²/s', '48 cm²/s'].map((s, i) => (
                  <button
                    key={s}
                    aria-pressed={prediction === i + 1}
                    onClick={() => predict(i + 1)}
                  >
                    {s}
                  </button>
                ))}
              </div>
              {!!prediction && (
                <p role="status">
                  {prediction === 2
                    ? 'Yes. The strips are twice as long and grow just as thick. Each now sweeps out 6 × 2 = 12 cm²/s, giving 24 together.'
                    : prediction === 1
                      ? 'The edge speeds stayed the same. Look at how much longer each moving edge is now.'
                      : 'The starting area quadrupled. Look at the lengths of the two edges that sweep out new area.'}
                </p>
              )}
            </>
          )}
        </div>
      </div>
      {frame === 0 && (
        <p>
          Why draw the square? Its area is one side multiplied by the other. As the right edge
          moves, it adds a strip as tall as the square already is. The top edge adds another strip.
          We’ll count those patches, then replay the same movement to see how time changes length
          and length changes area.
        </p>
      )}
      {frame === 1 && (
        <>
          <p>
            The pieces add to 1.24 cm². Check by measuring the whole square another way: 3.2² − 3² =
            1.24. Over 0.1 seconds, the average rate is 1.24 ÷ 0.1 = <strong>12.4 cm²/s</strong>.
            Was it gaining area quite that fast at the beginning?
          </p>
        </>
      )}
      {frame === 2 && (
        <>
          {fixed ? (
            <p>
              With the height held at 3 cm, the shape becomes a rectangle. Only the right strip
              appears. Its rate is exactly 3 × 2 = 6 cm²/s. Release the height to bring back the
              other strip and corner.
            </p>
          ) : (
            <p>
              Halving time halves each strip’s thickness. Its area and the time you divide by both
              halve, leaving 6 cm²/s. The corner halves in <em>two</em> directions. Its area
              quarters, so its rate halves. As the interval shrinks, the starting area rate
              approaches 6 + 6 = <strong>12 cm²/s</strong>.
            </p>
          )}
          <h3>The product rule</h3>
          <p>
            Let width w and height h move at their own speeds. The right strip runs along the old
            height and the top strip along the old width. Writing dw/dt for the width’s speed and
            dh/dt for the height’s speed gives
          </p>
          <M display tex={String.raw`\frac{d(wh)}{dt}=h\frac{dw}{dt}+w\frac{dh}{dt}.`} />
          <details className="reading-proof">
            <summary>Trace what happens to the corner in the formula</summary>
            <p>
              Δ means change. During a time interval Δt, the sides gain Δw and Δh. Subtract the old
              area from the new area to count just the two strips and corner.
            </p>
            <M
              display
              tex={String.raw`\Delta A = h\,\Delta w + w\,\Delta h + \Delta w\,\Delta h.`}
            />
            <p>
              Divide by elapsed time. In the corner, only one of its two gains is divided by time.
            </p>
            <M
              display
              tex={String.raw`\frac{\Delta A}{\Delta t}=h\frac{\Delta w}{\Delta t}+w\frac{\Delta h}{\Delta t}+\frac{\Delta w}{\Delta t}\,\Delta h.`}
            />
            <p>
              The first two ratios approach the edge speeds. The corner multiplies a finite speed by
              a height gain approaching zero. That is why only the two strip rates survive.
            </p>
          </details>
        </>
      )}
      {frame === 3 && !!clock && (
        <>
          <h3>Why does the ruler rate approach 6?</h3>
          <p>
            Call the side gain d centimetres. Each strip runs along 3 cm and is d cm thick. The two
            strips add 3d + 3d in area, and the corner adds d². Divide by the side gain d to find
            the area gained per centimetre.
          </p>
          <M display tex={String.raw`\frac{3d+3d+d^2}{d}=3+3+d=6+d.`} />
          <p>
            For the selected step, d = {n(m.dx)}, giving 6 + {n(m.dx)} = {n(m.areaPerCm)}. As you
            shorten the step, only that last d shrinks. The 6 comes from the two original 3 cm
            edges. That is why the size at the start matters.
          </p>
          <h3>Write the measurement as a derivative</h3>
          <p>
            Call area A, side length s and time t. At this instant dA/ds is the area gained per
            centimetre of side growth. ds/dt is the side’s speed. Multiplying converts the ruler
            rate into the area rate per second, dA/dt.
          </p>
          <M
            display
            tex={String.raw`\frac{dA}{dt}=\frac{dA}{ds}\frac{ds}{dt}=6\times2=12\;\mathrm{cm^2/s}.`}
          />
        </>
      )}
      {frame === 4 && (
        <>
          <h3>The rules for differentiable functions</h3>
          <p>
            A prime means the rate with respect to the function’s input. For two factors p and q,
            each strip contributes one term.
          </p>
          <M display tex={String.raw`(pq)'(x)=p'(x)q(x)+p(x)q'(x).`} />
          <p>
            For a chain, g takes x to an intermediate value, then f acts on that value. Evaluate the
            outer slope at the input it actually receives.
          </p>
          <M display tex={String.raw`(f\circ g)'(x)=f'(g(x))\,g'(x).`} />
          <p>
            In the square, g gives the side at a given time and f squares that length. At side 3,
            the outer slope is 2 × 3 and the inner speed is 2.
          </p>
        </>
      )}
      {frame === 5 && (
        <>
          <h3>Try the chain without the rectangle</h3>
          <p>
            For sin(x²), square x first, then take the sine of that answer in radians. Sine’s
            derivative is cosine. Which value belongs inside that cosine, and why?
          </p>
          <div className="rule-choices">
            {['x', 'x²', '2x'].map((s, i) => (
              <button key={s} aria-pressed={angle === i + 1} onClick={() => answer(i + 1)}>
                {s}
              </button>
            ))}
          </div>
          {!!angle && (
            <p role="status">
              {angle === 2
                ? 'Yes. Sine receives the square. Multiply its slope at that angle by the rate at which the angle changes.'
                : angle === 1
                  ? 'x goes into the square first. What comes out of the square?'
                  : '2x measures how quickly the angle changes. Which expression gives the angle itself?'}
            </p>
          )}
          {angle === 2 && <M display tex={String.raw`\frac{d}{dx}\sin(x^2)=\cos(x^2)\,2x.`} />}
          <Link to="?part=reading">Open the rule experiments and mixed practice →</Link>
        </>
      )}
      <nav aria-label="Reading shortcuts">
        <Link to={path + '#adding'}>Addition warm-up</Link>
        <Link to={path + '#revision'}>Both rules at a glance</Link>
      </nav>
    </article>
  );
}
