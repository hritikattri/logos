import { useState } from 'react';
import {
  C,
  Choices,
  Curve,
  Dot,
  Formula,
  Metric,
  Note,
  Panel,
  Plot,
  Range,
  path,
  projector,
} from './shared';
import { localValue, num, sample } from './math';
import type { Bounds } from './math';
type Kind = 'sin' | 'square' | 'corner';
export default function Microscope() {
  const [kind, setKind] = useState<Kind>('sin'),
    [depth, setDepth] = useState(0.25),
    [anchor, setAnchor] = useState(0.8),
    r = 10 ** -depth,
    a = kind === 'corner' ? 0 : anchor,
    f = kind === 'sin' ? Math.sin : kind === 'square' ? (x: number) => x * x : Math.abs,
    m = kind === 'sin' ? Math.cos(a) : kind === 'square' ? 2 * a : 0,
    b: Bounds = { x: [-2.5, 2.5], y: [-1.5, kind === 'square' ? 5 : 2] },
    local: Bounds = { x: [-1.5, 1.5], y: [-2.5, 3] },
    error = Math.max(
      ...sample((u) => Math.abs(localValue(kind, a, r, u) - m * u), -1, 1, 120).map((p) => p[1]),
    );
  return (
    <>
      <Choices
        label="Microscope specimen"
        options={[
          { value: 'sin', label: 'Sine: curved but smooth' },
          { value: 'square', label: 'Parabola: a flat patch emerges' },
          { value: 'corner', label: 'Absolute value: the corner persists' },
        ]}
        value={kind}
        onChange={setKind}
      />
      <div className="nx-two nx-layout nx-equal">
        <Panel title="Where you are looking" note={`Center x = ${num(a)}`}>
          <Plot bounds={b} label="Global function with the microscope window highlighted">
            <Curve fn={f} bounds={b} />
            <Curve fn={(x) => f(a) + m * (x - a)} bounds={b} color={C.rose} dashed />
            <Dot at={[a, f(a)]} bounds={b} />
            <path
              d={path(sample(f, a - r, a + r, 80), b)}
              stroke={C.amber}
              strokeWidth="7"
              opacity=".6"
              fill="none"
            />
            <rect
              x={projector(b)([a - r, 0])[0]}
              y="42"
              width={Math.max(2, projector(b)([a + r, 0])[0] - projector(b)([a - r, 0])[0])}
              height="276"
              fill={C.amber}
              fillOpacity=".08"
              stroke={C.amber}
              strokeDasharray="5 5"
            />
          </Plot>
          <div className="nx-controls">
            <Range
              label="Microscope depth"
              value={depth}
              min={0}
              max={4}
              step={0.02}
              onChange={setDepth}
              format={(d) => `${num(10 ** d, 0)}×`}
            />
            {kind !== 'corner' && (
              <Range
                label="Center position · a"
                value={anchor}
                min={-0.8}
                max={1.2}
                step={0.02}
                onChange={setAnchor}
              />
            )}
          </div>
        </Panel>
        <Panel
          title="The same patch, rescaled"
          note={`One unit here = ${num(r, 5)} original units`}
        >
          <Plot
            bounds={local}
            label="Rescaled local function compared with its candidate tangent"
            xLabel="local u"
            yLabel="local height"
          >
            <Curve fn={(u) => localValue(kind, a, r, u)} bounds={local} color={C.amber} />
            <Curve fn={(u) => m * u} bounds={local} color={C.rose} dashed />
            <Dot at={[0, 0]} bounds={local} color={C.ink} />
          </Plot>
          <div className="nx-metrics nx-inset">
            <Metric label="Window radius · r" value={num(r, 5)} />
            <Metric
              label="Max departure from line"
              value={num(error, 5)}
              detail="In rescaled units, for |u| ≤ 1"
            />
          </div>
        </Panel>
      </div>
      <div className="nx-reading">
        <div>
          <h2>
            {kind === 'corner'
              ? 'More zoom does not remove a corner.'
              : 'The curve approaches a line in these coordinates.'}
          </h2>
          <p>
            {kind === 'corner'
              ? 'The left side has slope −1 and the right side has slope +1 at every scale. The displayed candidate line has slope zero; its error remains one. No single line can match both sides.'
              : 'We subtract the center height and divide both coordinates by the window radius. The tangent stays fixed while the curve’s departure from it decreases. This is the local linear behavior that a derivative describes.'}
          </p>
        </div>
        <div>
          <Formula tex={String.raw`u=\frac{x-a}{r},\qquad v=\frac{f(a+ru)-f(a)}{r}`} />
          <Note>
            Both coordinates are divided by r. The right panel keeps the same plotting aspect ratio
            at every depth. Amber is the function; the dashed rose line is the candidate local
            linear model.
          </Note>
        </div>
      </div>
    </>
  );
}
