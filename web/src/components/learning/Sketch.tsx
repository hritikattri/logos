import { useLearningValue } from './state';
import { useRef, useState } from 'react';
import { C, Curve, Dot, Formula, Metric, Note, Panel, Plot, Range, path } from './shared';
import { clamp, derivative, num, original, sketchFeedback } from './math';
import type { Bounds, XY } from './math';
const N = 81,
  bounds: Bounds = { x: [-2, 2], y: [-2, 4] };
export default function Sketch() {
  const [sketch, setSketch] = useLearningValue<(number | null)[]>('sketch', () =>
      Array(N).fill(null),
    ),
    [show, setShow] = useLearningValue('show', false),
    [cursor, setCursor] = useLearningValue('cursor', 0),
    [height, setHeight] = useState(0),
    last = useRef<XY | null>(null);
  const feedback = sketchFeedback(sketch),
    write = (p: XY, start: boolean) => {
      const i = Math.round(clamp((p[0] + 2) / 4) * (N - 1)),
        prev = start ? null : last.current;
      last.current = [i, p[1]];
      setSketch((old) => {
        const next = [...old];
        if (prev) {
          const lo = Math.min(prev[0], i),
            hi = Math.max(prev[0], i);
          for (let j = lo; j <= hi; j++)
            next[j] =
              prev[1] + (p[1] - prev[1]) * (i === prev[0] ? 1 : (j - prev[0]) / (i - prev[0]));
        }
        next[i] = p[1];
        return next;
      });
      setCursor(-2 + (4 * i) / (N - 1));
      setHeight(p[1]);
    };
  const segments: XY[][] = [];
  let segment: XY[] = [];
  sketch.forEach((v, i) => {
    if (v === null) {
      if (segment.length) segments.push(segment);
      segment = [];
    } else segment.push([-2 + (4 * i) / (N - 1), v]);
  });
  if (segment.length) segments.push(segment);
  return (
    <>
      <div className="lg-two lg-layout">
        <aside className="lg-explain">
          <span className="lg-kicker">DRAW / INSPECT / REVISE</span>
          <h2>The derivative is a record of slopes.</h2>
          <p className="lesson-essential-context">
            f(x) is the original curve’s height. f′(x) is its slope at the same horizontal position.
            You are drawing a second graph: its height should equal that slope. Rising sections need
            positive heights, falling sections negative heights, and horizontal tangents zero.
          </p>
          <Formula tex={String.raw`f(x)=0.4x^3-1.2x`} />
          <p>
            First look for the two horizontal tangents. Your derivative should cross zero at those x
            positions. Then compare the sign on each interval.
          </p>
          <Note kind={feedback.rmse !== null && feedback.rmse < 0.25 ? 'success' : ''}>
            {feedback.message}
          </Note>
          <div className="lg-metrics">
            <Metric label="Curve covered" value={`${Math.round(feedback.coverage * 100)}%`} />
            <Metric
              label="RMS slope error"
              value={feedback.rmse === null ? '—' : num(feedback.rmse)}
              detail="Only sampled positions are compared"
            />
          </div>
          {show && (
            <>
              <Formula tex={String.raw`f'(x)=0.4(3x^2)-1.2=1.2(x^2-1)`} />
              <p>
                The power rule turns x³ into 3x²; the linear term contributes −1.2. The slope is
                zero at x=−1 and x=1, negative between them, and positive outside. RMS error squares
                each sampled slope error, averages those squares, then takes a square root. Coverage
                reports how much you drew; a small error on one patch does not describe the rest.
              </p>
            </>
          )}
          <details className="lg-details">
            <summary>Draw with the keyboard</summary>
            <p>Choose a position and slope, then place a sample. Adjacent samples connect.</p>
            <Range
              label="Sketch position · x"
              value={cursor}
              min={-2}
              max={2}
              step={0.05}
              onChange={setCursor}
            />
            <Range
              label="Sketch slope"
              value={height}
              min={-2}
              max={4}
              step={0.05}
              onChange={setHeight}
            />
            <button onClick={() => write([cursor, height], true)}>Place sketch point</button>
          </details>
          <p className="lg-caption">
            Feedback comes from the exact derivative and your sampled drawing. It does not infer
            what you understand from one sketch.
          </p>
        </aside>
        <div className="lg-stack">
          <Panel title="Read the original curve" note="Where is it rising? Falling?">
            <Plot
              bounds={{ x: [-2, 2], y: [-1.8, 1.8] }}
              label="Original cubic curve with turning points at minus one and one"
            >
              <Curve fn={original} bounds={{ x: [-2, 2], y: [-1.8, 1.8] }} />
              <Dot
                at={[cursor, original(cursor)]}
                bounds={{ x: [-2, 2], y: [-1.8, 1.8] }}
                color={C.amber}
              />
            </Plot>
          </Panel>
          <Panel title="Sketch its derivative" note="Draw with a mouse, pen, or finger">
            <Plot
              bounds={bounds}
              label="Drawing canvas for your derivative sketch"
              onPoint={write}
              xLabel="x"
              yLabel="slope"
            >
              {show && <Curve fn={derivative} bounds={bounds} color={C.green} dashed />}
              {segments.map((s, i) => (
                <path
                  key={i}
                  d={path(s, bounds)}
                  fill="none"
                  stroke={C.rose}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              ))}
              <Dot at={[cursor, height]} bounds={bounds} color={C.rose} />
            </Plot>
            <div className="lg-actions">
              <button
                onClick={() => {
                  setSketch(Array(N).fill(null));
                  setShow(false);
                }}
              >
                Clear sketch
              </button>
              <button
                onClick={() => {
                  setSketch(
                    Array.from({ length: N }, (_, i) => {
                      const x = -2 + (4 * i) / (N - 1);
                      return 0.65 * x * x - 0.45;
                    }),
                  );
                  setShow(false);
                }}
              >
                Try an example sketch
              </button>
              <button className="lg-primary" aria-pressed={show} onClick={() => setShow((s) => !s)}>
                {show ? 'Hide comparison' : 'Compare with derivative'}
              </button>
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
