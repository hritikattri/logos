import { useState } from 'react';
import {
  C,
  Curve,
  Dot,
  Formula,
  Metric,
  Panel,
  Plot,
  Range,
  Transport,
  usePlayback,
} from './shared';
import { num, TAU } from './math';
import type { Bounds, XY } from './math';
const frequencies = [1, 3, 5],
  colors = [C.green, C.amber, C.rose];
export default function Lenses() {
  const [amps, setAmps] = useState([1, 0.33, 0.2]),
    [muted, setMuted] = useState([false, false, false]),
    [selected, setSelected] = useState<number | null>(null),
    play = usePlayback(14, true),
    phase = play.value * TAU,
    active = amps.map((a, i) => (muted[i] ? 0 : a)),
    wave = (t: number) => active.reduce((s, a, i) => s + a * Math.sin(frequencies[i] * t), 0),
    extent = Math.max(2.4, active.reduce((s, a) => s + a, 0) * 1.08),
    b: Bounds = { x: [0, TAU], y: [-extent, extent] },
    sum: XY = [0, 0],
    vectors = active.map((a, i) => {
      const start: [number, number] = [...sum];
      sum[0] += a * Math.cos(frequencies[i] * phase);
      sum[1] += a * Math.sin(frequencies[i] * phase);
      return { start, end: [...sum] as XY, a };
    }),
    scale =
      140 /
      Math.max(
        1.2,
        active.reduce((s, a) => s + a, 0),
      ),
    project = ([x, y]: XY): XY => [320 + x * scale, 180 - y * scale];
  return (
    <>
      <div className="nx-two nx-layout nx-equal">
        <Panel
          title="One signal, measured through time"
          note="Select a harmonic to follow its contribution"
        >
          <Plot
            bounds={b}
            label="Waveform made by adding three odd harmonics"
            xLabel="phase · radians"
            yLabel="signal"
          >
            {active.map((a, i) => (
              <Curve
                key={i}
                fn={(t) => a * Math.sin(frequencies[i] * t)}
                bounds={b}
                color={colors[i]}
                dashed
                opacity={selected === i ? 0.9 : 0.2}
              />
            ))}
            <Curve fn={wave} bounds={b} color={C.ink} />
            <Dot at={[phase, wave(phase)]} bounds={b} color={C.blue} />
          </Plot>
        </Panel>
        <Panel
          title="The same sum, drawn as rotating vectors"
          note="The endpoint’s height is the signal value"
        >
          <svg
            className="nx-phasors"
            viewBox="0 0 640 360"
            role="img"
            aria-label="Three head-to-tail rotating complex vectors whose vertical sum equals the waveform"
          >
            <path d="M42 180H598M320 30V330" stroke="#c6d0c5" fill="none" />
            {vectors.map((v, i) => {
              const a = project(v.start),
                e = project(v.end);
              return (
                <g key={i} opacity={selected === null || selected === i ? 1 : 0.3}>
                  <circle
                    cx={a[0]}
                    cy={a[1]}
                    r={v.a * scale}
                    fill="none"
                    stroke={colors[i]}
                    strokeOpacity=".24"
                  />
                  <line
                    x1={a[0]}
                    y1={a[1]}
                    x2={e[0]}
                    y2={e[1]}
                    stroke={colors[i]}
                    strokeWidth="4"
                  />
                  <circle cx={e[0]} cy={e[1]} r="5" fill={colors[i]} />
                </g>
              );
            })}
            <path
              d={`M${project(sum)[0]} ${project(sum)[1]}H590`}
              stroke={C.blue}
              strokeDasharray="5 5"
              fill="none"
            />
            <circle cx="590" cy={project(sum)[1]} r="6" fill={C.blue} />
            <text x="44" y="334" className="nx-svg-note">
              Real → · imaginary ↑ · common phase {num(phase, 2)}
            </text>
          </svg>
        </Panel>
      </div>
      <Transport playback={play} label="Common phase" />
      <div className="nx-two nx-layout">
        <Panel title="Build the spectrum" note="Amplitudes, not power">
          <div className="nx-spectrum">
            {amps.map((a, i) => (
              <div key={i}>
                <button
                  className="nx-spectrum-bar"
                  aria-label={`Select harmonic ${frequencies[i]}`}
                  aria-pressed={selected === i}
                  onClick={() => setSelected(selected === i ? null : i)}
                >
                  <span style={{ height: `${(active[i] / 1.3) * 140}px`, background: colors[i] }} />
                  <strong>{frequencies[i]}×</strong>
                </button>
                <Range
                  label={`Amplitude · ${frequencies[i]}×`}
                  value={a}
                  min={0}
                  max={1.3}
                  step={0.01}
                  onChange={(v) => setAmps((old) => old.map((x, j) => (j === i ? v : x)))}
                />
                <button
                  className="nx-link"
                  aria-pressed={muted[i]}
                  onClick={() => setMuted((old) => old.map((x, j) => (j === i ? !x : x)))}
                >
                  {muted[i] ? 'Unmute' : 'Mute'} {frequencies[i]}×
                </button>
              </div>
            ))}
          </div>
        </Panel>
        <aside className="nx-explain">
          <span className="nx-kicker">THREE VIEWS / ONE STATE</span>
          <h2>A waveform is a sum you can take apart.</h2>
          <Formula tex={String.raw`s(t)=a_1\sin t+a_3\sin 3t+a_5\sin 5t`} />
          <p>
            Each vector rotates at its harmonic’s frequency. Add them head to tail. The final height
            equals the black curve’s value at the blue point.
          </p>
          <div className="nx-metrics">
            <Metric label="Signal at current phase" value={num(wave(phase))} />
            <Metric label="Rotating-vector height" value={num(sum[1])} />
          </div>
          <p className="nx-caption">
            This is a constructed three-harmonic signal. The spectrum displays the chosen
            coefficients; it is not an estimated transform of an arbitrary recording.
          </p>
          <button
            onClick={() => {
              setAmps([1, 0.33, 0.2]);
              setMuted([false, false, false]);
              setSelected(null);
              play.reset();
            }}
          >
            Reset signal
          </button>
        </aside>
      </div>
    </>
  );
}
