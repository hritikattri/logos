import { useState } from 'react';
import {
  C,
  Curve,
  Dot,
  Formula,
  Line,
  Metric,
  Panel,
  Plot,
  Range,
  Transport,
  usePlayback,
} from './shared';
import { clamp, lerp, num } from './math';
import type { Bounds } from './math';
export default function Director() {
  const play = usePlayback(24),
    [a, setA] = useState(0.7),
    [manualH, setManualH] = useState<number | null>(null),
    t = play.value,
    x = 1.2,
    camera = clamp((t - 0.38) / 0.4),
    h = manualH ?? lerp(1.4, 0.045, clamp((t - 0.24) / 0.72)),
    f = (u: number) => a * u * u,
    slope = a * (2 * x + h),
    bounds: Bounds = {
      x: [lerp(-0.3, 0.75, camera), Math.max(lerp(3.1, 1.95, camera), x + h + 0.15)],
      y: [lerp(-0.6, f(x) - 0.45, camera), Math.max(lerp(8, f(x) + 2.5, camera), f(x + h) + 0.3)],
    },
    chapter = Math.min(3, Math.floor(t * 4));
  const narration = [
    `The moving dot follows s(t) = ${num(a)}t². At t = 1.2, its position is ${num(f(x))}.`,
    `A second position gives an average velocity. Over the current interval h = ${num(h)}, the velocity is ${num(slope)}.`,
    `The camera moves closer to the first point. The same curve and the same two positions are still being measured.`,
    `As the interval shrinks, the average velocity approaches ${num(2 * a * x)}. This is the instantaneous velocity at t = 1.2.`,
  ];
  return (
    <>
      <div className="nx-two nx-layout">
        <Panel title="A directed explanation" note="24 seconds · pause and intervene">
          <div className="nx-motion-track">
            <span>Position s</span>
            <svg
              viewBox="0 0 640 85"
              role="img"
              aria-label="Positions on a straight track corresponding to the plotted curve"
            >
              <line x1="42" x2="598" y1="42" y2="42" stroke="#bdc9bb" strokeWidth="2" />
              <circle cx={42 + (f(x) / 9) * 556} cy="42" r="10" fill={C.green} />
              <circle cx={42 + (f(x + h) / 9) * 556} cy="42" r="8" fill={C.amber} />
              <text x="42" y="73">
                0
              </text>
              <text x="598" y="73" textAnchor="end">
                9 units
              </text>
            </svg>
          </div>
          <Plot
            bounds={bounds}
            label="Camera-directed secant-to-tangent explanation"
            xLabel="time"
            yLabel="position"
          >
            <Curve fn={f} bounds={bounds} />
            <Curve fn={(u) => f(x) + slope * (u - x)} bounds={bounds} color={C.amber} />
            <Curve fn={(u) => f(x) + 2 * a * x * (u - x)} bounds={bounds} color={C.rose} dashed />
            <Line a={[x, f(x)]} b={[x + h, f(x)]} bounds={bounds} dashed />
            <Line a={[x + h, f(x)]} b={[x + h, f(x + h)]} bounds={bounds} dashed />
            <Dot at={[x, f(x)]} bounds={bounds} />
            <Dot at={[x + h, f(x + h)]} bounds={bounds} color={C.amber} />
          </Plot>
          <Transport
            playback={play}
            activeChapter={chapter}
            chapters={['Position', 'Average velocity', 'Move closer', 'Instantaneous velocity']}
          />
        </Panel>
        <aside className="nx-explain">
          <span className="nx-kicker">LIVE NARRATION / {chapter + 1}</span>
          <h2>
            {
              [
                'Start with a moving object.',
                'Measure two positions.',
                'Keep the mathematics. Move the camera.',
                'Make the interval smaller.',
              ][chapter]
            }
          </h2>
          <p className="nx-narration" aria-live="off">
            {narration[chapter]}
          </p>
          <Formula tex={String.raw`v_{\rm avg}=\frac{a(t+h)^2-at^2}{h}=a(2t+h)`} />
          <div className="nx-controls">
            <Range
              label="Motion coefficient · a"
              value={a}
              min={0.2}
              max={1}
              step={0.02}
              onChange={setA}
            />
            <Range
              label="Explore the interval · h"
              value={h}
              min={0.03}
              max={1.4}
              onChange={(v) => {
                play.setPlaying(false);
                setManualH(v);
              }}
            />
            {manualH !== null && (
              <button className="nx-link" onClick={() => setManualH(null)}>
                Return interval control to the explanation
              </button>
            )}
          </div>
          <div className="nx-metrics">
            <Metric label="Average velocity" value={num(slope)} />
            <Metric label="Instantaneous velocity" value={num(2 * a * x)} />
          </div>
          <p className="nx-caption">
            Changing a updates the curve, positions, slopes, and narration. Timeline controls remain
            available at every point.
          </p>
        </aside>
      </div>
    </>
  );
}
