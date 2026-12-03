import { useState } from 'react';
import {
  Callout,
  Curve,
  Dot,
  Figure,
  Line,
  Equation,
  Measure,
  Plot,
  Range,
  Steps,
  Tabs,
  projector,
} from './shared';
import { clamp, n } from './math';
const titles = [
  'Place the first point',
  'Place a second point',
  'Connect and measure',
  'Bring them together',
];
const bounds = { x: [0, 3] as [number, number], y: [0, 4.5] as [number, number] },
  f = (x: number) => (x * x) / 2;
export default function Construct() {
  const [step, setStep] = useState(0),
    [a, setA] = useState(1),
    [h, setH] = useState(0.6),
    [placed, setPlaced] = useState(false),
    [second, setSecond] = useState(false),
    [connected, setConnected] = useState(false),
    [ratio, setRatio] = useState<'rise' | 'run'>('rise'),
    [message, setMessage] = useState('');
  const b = a + h,
    rise = f(b) - f(a),
    slope = rise / h,
    hasA = placed || step > 0,
    hasB = second || step > 1,
    hasLine = connected || step > 2,
    project = projector(bounds),
    pa = project([a, f(a)]),
    pb = project([b, f(b)]);
  function place(x: number) {
    if (step === 0) {
      setA(clamp(x, 0.25, 2));
      setPlaced(true);
      setMessage('Point A is on the curve. You can move it with the slider.');
    } else if (step === 1) {
      if (x <= a + 0.02) {
        setMessage(
          'Choose B to the right of A. A nonzero horizontal gap lets us divide by that gap.',
        );
        return;
      }
      setH(clamp(x - a, 0.02, 0.9));
      setSecond(true);
      setMessage('Point B is on the same curve. Its horizontal distance from A is h.');
    }
  }
  return (
    <>
      <div className="ex-story-layout">
        <Figure
          title="Build a slope from two points"
          caption="The curve is y = x²/2. Click the graph to place points, or use the sliders and placement buttons below."
        >
          <div className="ex-scene">
            <Plot
              bounds={bounds}
              label="Construct a secant on y equals x squared over two"
              xLabel="x"
              yLabel="y"
              onPoint={(p) => place(p[0])}
            >
              <Curve fn={f} bounds={bounds} />
              {step === 3 && (
                <Curve
                  fn={(x) => f(a) + a * (x - a)}
                  bounds={bounds}
                  color="#426c9b"
                  dashed
                  width={2}
                />
              )}
              {hasLine && hasB && (
                <>
                  <Line a={[a, f(a)]} b={[b, f(b)]} bounds={bounds} color="#b74775" />
                  <Line a={[a, f(a)]} b={[b, f(a)]} bounds={bounds} color="#287f75" dashed />
                  <Line a={[b, f(a)]} b={[b, f(b)]} bounds={bounds} color="#a66424" dashed />
                </>
              )}
              {hasA && (
                <>
                  <Dot at={[a, f(a)]} bounds={bounds} color="#287f75" />
                  <text x={pa[0] - 12} y={pa[1] + 24} textAnchor="end" className="ex-plot-text">
                    A
                  </text>
                </>
              )}
              {hasB && (
                <>
                  <Dot at={[b, f(b)]} bounds={bounds} color="#b74775" />
                  <text x={pb[0] + 10} y={pb[1] - 12} className="ex-plot-text">
                    B
                  </text>
                </>
              )}
            </Plot>
          </div>
          {hasLine && (
            <div className="ex-triangle-key">
              <span>
                <i style={{ background: '#287f75' }} />
                Run: {n(h, 3)}
              </span>
              <span>
                <i style={{ background: '#a66424' }} />
                Rise: {n(rise, 4)}
              </span>
              <span>
                <i style={{ background: '#b74775' }} />
                Line slope: {n(slope, 4)}
              </span>
              {step === 3 && (
                <span>
                  <i style={{ background: '#426c9b' }} />
                  Tangent slope: {n(a)}
                </span>
              )}
            </div>
          )}
          <div className="ex-controls">
            {step === 0 ? (
              <>
                <Range
                  label="First point · x coordinate"
                  value={a}
                  min={0.25}
                  max={2}
                  step={0.05}
                  onChange={setA}
                />
                <button className="ex-primary" onClick={() => place(a)}>
                  Place point A
                </button>
              </>
            ) : (
              <Range
                label="Horizontal gap · h"
                value={h}
                min={0.02}
                max={0.9}
                step={0.01}
                onChange={setH}
              />
            )}{' '}
            {step === 1 && (
              <button className="ex-primary" onClick={() => place(b)}>
                Place point B
              </button>
            )}
            {step === 2 && (
              <button className="ex-primary" onClick={() => setConnected(true)}>
                {connected ? 'Line connected' : 'Connect A and B'}
              </button>
            )}
          </div>
          {message && (
            <p className="ex-caption" role="status">
              {message}
            </p>
          )}
        </Figure>
        <section className="ex-story-copy">
          <span className="ex-eyebrow">YOU BUILD IT / {step + 1} OF 4</span>
          <h2>
            {
              [
                'Choose where to begin.',
                'Give yourself a second measurement.',
                'Make a rise-over-run triangle.',
                'Turn a two-point slope into a local slope.',
              ][step]
            }
          </h2>
          <p>
            {
              [
                'A point tells you a height, but one point cannot tell you how quickly height changes. Place A on the curve.',
                'Put B to the right of A. Both points belong to the same curve. Their horizontal separation, h, is the input change.',
                'Connect the points with a straight line. The teal leg is the horizontal change; the amber leg is the vertical change. Their ratio gives the line’s slope.',
                'Decrease the horizontal gap. The line through A and B turns toward the tangent at A. The two-point slope approaches the derivative, which here equals A’s x coordinate.',
              ][step]
            }
          </p>
          {step === 2 && !connected && (
            <Callout>
              Connect the two points to reveal the measurement triangle. The two legs will separate
              the height change from the input change.
            </Callout>
          )}
          {step >= 2 && hasLine && (
            <>
              <div className="ex-measures">
                <Measure label="Rise · vertical change" value={n(rise, 4)} />
                <Measure label="Run · horizontal change" value={n(h)} />
              </div>
              <Tabs
                label="Which division measures slope?"
                options={[
                  { value: 'rise', label: 'Rise ÷ run' },
                  { value: 'run', label: 'Run ÷ rise' },
                ]}
                value={ratio}
                onChange={setRatio}
              />
              <Equation
                tex={
                  ratio === 'rise'
                    ? String.raw`\frac{${n(rise, 4)}}{${n(h)}}=${n(slope, 4)}`
                    : String.raw`\frac{${n(h)}}{${n(rise, 4)}}=${n(h / rise, 4)}`
                }
              />
              <Callout kind={ratio === 'run' ? 'warning' : ''}>
                {ratio === 'run'
                  ? 'This is horizontal change per vertical change. To describe how y changes when x changes, put the vertical change on top.'
                  : `The line rises ${n(slope)} y-units for each x-unit. This is the secant slope, measured across a nonzero gap.`}
              </Callout>
            </>
          )}
          {step === 3 && (
            <>
              <Measure label="Derivative at A · limiting slope" value={n(a)} />
              <Equation
                tex={String.raw`\frac{f(a+h)-f(a)}{h}=a+\frac h2\quad\longrightarrow\quad a`}
              />
              <p className="ex-muted">
                The shrinking triangle keeps its rise/run meaning. The limit describes the slope
                approached as the gap shrinks.
              </p>
            </>
          )}
        </section>
      </div>
      <Steps
        titles={titles}
        step={step}
        onChange={(i) => {
          setStep(i);
          setMessage('');
        }}
      />
    </>
  );
}
