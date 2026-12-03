import { GuidedReading } from '../lesson/GuidedReading';
import { standaloneNarratives } from './standaloneNarratives';
import { useLearningValue } from './state';
import { useMemo, useState } from 'react';
import {
  C,
  Curve,
  Dot,
  Metric,
  Note,
  Panel,
  Plot,
  Range,
  Transport,
  readText,
  usePlayback,
  path,
} from './shared';
import { measuredPeriod, num, parseObservations, pendulum, TAU } from './math';
import type { Bounds } from './math';
export default function PendulumLab() {
  const [length, setLength] = useLearningValue('length', 1.2),
    [angle, setAngle] = useLearningValue('angle', 65),
    [csv, setCsv] = useLearningValue('csv', ''),
    [analyzed, setAnalyzed] = useLearningValue('analyzed', false),
    [error, setError] = useState(''),
    [observed, setObserved] = useState<ReturnType<typeof parseObservations> | null>(() => {
      if (!analyzed) return null;
      try {
        const r = parseObservations(csv);
        return measuredPeriod(r) ? r : null;
      } catch {
        return null;
      }
    }),
    play = usePlayback(12, true),
    rows = useMemo(() => pendulum(length, angle, 24), [length, angle]),
    time = play.value * 12,
    current = rows[Math.min(rows.length - 1, Math.round(time / 0.008))],
    period = measuredPeriod(rows)!,
    small = TAU * Math.sqrt(length / 9.81),
    bob = [
      320 + 72 * length * Math.sin(current.theta),
      110 + 72 * length * Math.cos(current.theta),
    ],
    approx = (angle * Math.PI) / 180,
    b: Bounds = { x: [0, 12], y: [-2.2, 2.2] },
    observedT = observed ? measuredPeriod(observed) : null;
  const analyze = (text = csv) => {
    try {
      const parsed = parseObservations(text);
      if (measuredPeriod(parsed) === null)
        throw new Error(
          'Include at least two positive-to-negative zero crossings to measure a full period.',
        );
      setObserved(parsed);
      setAnalyzed(true);
      setError('');
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const editCSV = (text: string) => {
    if (new TextEncoder().encode(JSON.stringify(text)).length > 30000) {
      setError('Use a CSV smaller than 30 KB so it can be saved with this lesson.');
      return false;
    }
    setCsv(text);
    setAnalyzed(false);
    setObserved(null);
    return true;
  };
  const example = () => {
    const text =
      't,theta_degrees\n' +
      rows
        .filter((_, i) => i % 12 === 0)
        .map((r) => `${r.t.toFixed(3)},${((r.theta * 180) / Math.PI).toFixed(5)}`)
        .join('\n');
    editCSV(text);
    analyze(text);
  };
  return (
    <>
      <div className="lg-two lg-layout">
        <aside className="lg-explain">
          <GuidedReading steps={standaloneNarratives.pendulum} frameKey="pendulum-reading" />
          <div className="lg-metrics">
            <Metric label="Period from simulated crossings" value={`${num(period)} s`} />
            <Metric label="Small-angle prediction" value={`${num(small)} s`} />
            <Metric
              label="Prediction shortfall"
              value={`${num(((period - small) / period) * 100, 2)}%`}
              detail="Relative to the simulated period"
            />
            <Metric label="Current time" value={`${num(time, 2)} s`} />
          </div>
          <p>
            Raise the release angle. The exact model takes longer to swing, while the small-angle
            prediction still depends only on length.
          </p>
          <Note>
            Motion is simulated with fourth-order Runge–Kutta. The period is measured between
            repeated downward zero crossings, with crossing times interpolated between samples.
            Gravity is 9.81 m/s².
          </Note>
        </aside>
        <Panel title="Release a pendulum" note="Rigid rod · nonlinear dynamics">
          <svg
            className="lg-pendulum"
            viewBox="0 0 640 310"
            role="img"
            aria-label="Pendulum with full nonlinear motion and a dashed small-angle prediction"
          >
            <path d="M210 110H430" stroke={C.ink} strokeWidth="5" />
            <path d="M320 110V290" stroke="#d5dcd0" strokeDasharray="5 5" />
            <line
              x1="320"
              y1="110"
              x2={
                320 +
                72 *
                  length *
                  Math.sin(((angle * Math.PI) / 180) * Math.cos(Math.sqrt(9.81 / length) * time))
              }
              y2={
                110 +
                72 *
                  length *
                  Math.cos(((angle * Math.PI) / 180) * Math.cos(Math.sqrt(9.81 / length) * time))
              }
              stroke={C.rose}
              strokeWidth="2"
              strokeDasharray="7 5"
            />
            <line x1="320" y1="110" x2={bob[0]} y2={bob[1]} stroke={C.ink} strokeWidth="3" />
            <circle cx={bob[0]} cy={bob[1]} r="17" fill={C.green} />
            <circle cx="320" cy="110" r="6" fill={C.ink} />
            <text x="42" y="287" className="lg-svg-note">
              Green: full dynamics · dashed rose: small-angle prediction
            </text>
          </svg>
          <Transport playback={play} label="Simulation time" />
          <div className="lg-controls lg-two">
            <Range
              label="Pendulum length · m"
              value={length}
              min={0.5}
              max={2.5}
              step={0.05}
              onChange={(v) => {
                setLength(v);
                play.reset();
              }}
            />
            <Range
              label="Release angle · degrees"
              value={angle}
              min={5}
              max={120}
              step={1}
              onChange={(v) => {
                setAngle(v);
                play.reset();
              }}
            />
          </div>
        </Panel>
      </div>
      <Panel title="Angle through time" note="Both models start at rest at the same release angle">
        <Plot
          bounds={b}
          label="Full pendulum angle and small-angle prediction over twelve seconds"
          xLabel="seconds"
          yLabel="radians"
        >
          <path
            d={path(
              rows.filter((r, i) => r.t <= 12 && i % 3 === 0).map((r) => [r.t, r.theta]),
              b,
            )}
            fill="none"
            stroke={C.green}
            strokeWidth="3"
          />
          <Curve
            bounds={b}
            fn={(t) => approx * Math.cos(Math.sqrt(9.81 / length) * t)}
            color={C.rose}
            dashed
          />
          <Dot at={[time, current.theta]} bounds={b} />
        </Plot>
      </Panel>
      <div className="lg-two lg-layout">
        <div className="lg-explain">
          <h2>
            {observedT
              ? 'A period measured from your data.'
              : 'Use the model to ask an experimental question.'}
          </h2>
          {observedT && observed ? (
            <>
              <div className="lg-metrics">
                <Metric label="Observed period" value={`${num(observedT)} s`} />
                <Metric
                  label="Small-angle inferred length"
                  value={`${num(9.81 * (observedT / TAU) ** 2)} m`}
                />
              </div>
              <Plot
                bounds={{ x: [observed[0].t, observed[observed.length - 1].t], y: [-2.3, 2.3] }}
                label="Imported angle observations"
                xLabel="seconds"
                yLabel="radians"
              >
                <path
                  d={path(
                    observed.map((r) => [r.t, r.theta]),
                    { x: [observed[0].t, observed[observed.length - 1].t], y: [-2.3, 2.3] },
                  )}
                  stroke={C.blue}
                  fill="none"
                  strokeWidth="2"
                />
              </Plot>
            </>
          ) : (
            <p>
              Could you infer the length from a measured period? Try the example, then compare the
              inferred length with the actual model length.
            </p>
          )}
          <p className="lg-caption">
            The length estimate assumes small angles and Earth gravity. Large amplitudes, noise, and
            damping can bias it. The example CSV is generated from this simulation; it is not
            physical measurement data.
          </p>
        </div>
        <Panel title="Bring observations into the same experiment" note="CSV · seconds and degrees">
          <div className="lg-inset">
            <label className="lg-field">
              Measurements
              <textarea
                aria-label="Pendulum CSV measurements"
                value={csv}
                onChange={(e) => editCSV(e.target.value)}
                placeholder={'t,theta_degrees\n0,10\n0.1,9.6\n…'}
                spellCheck={false}
              />
            </label>
            <div className="lg-actions">
              <button onClick={example}>Use simulated example CSV</button>
              <button className="lg-primary" onClick={() => analyze()}>
                Analyze measurements
              </button>
              <label className="lg-file">
                Open CSV
                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f)
                      try {
                        const text = await readText(f);
                        if (editCSV(text)) analyze(text);
                      } catch (e) {
                        setError((e as Error).message);
                      }
                  }}
                />
              </label>
            </div>
            {error && (
              <p role="alert" className="lg-error">
                {error}
              </p>
            )}
          </div>
        </Panel>
      </div>
    </>
  );
}
