import { useLearningValue } from './state';
import { lazy, Suspense, useState } from 'react';
import { C, Dot, Formula, Line, Metric, Note, Panel, Plot, Range } from './shared';
import { num } from './math';
import { cross } from './spatialMath';
import type { V3 } from './spatialMath';
import type { Bounds } from './math';
const Spatial = lazy(() => import('./Spatial'));
const target: V3 = [0, -2, 3],
  b: Bounds = { x: [-0.2, 2.6], y: [-0.5, 2] };
export default function Inverse() {
  const [v, setV] = useLearningValue<V3>('v', [0.6, 1.9, 0.3]),
    [revealed, setRevealed] = useState(false),
    n = cross([2, 0, 0], v),
    error = Math.hypot(...n.map((x, i) => x - target[i])),
    success = error < 0.035;
  return (
    <>
      <div className="lg-two lg-layout">
        <aside className="lg-explain">
          <span className="lg-kicker">CONSTRUCT THE INPUT</span>
          <h2>
            {success ? 'You found a family of solutions.' : 'A target normal. An unknown vector.'}
          </h2>
          <p>
            The lavender arrow is the target. Change v until its cross product with u matches the
            target in both direction and length.
          </p>
          <p className="lesson-essential-context">
            u=(2,0,0) is fixed. v is the input arrow you change, and n=u×v is the resulting
            perpendicular area arrow. Subscripts x, y, z name an arrow’s three coordinates. The
            target is n=(0,−2,3). Match that output rather than copying its coordinates into v.
          </p>
          <Formula tex={String.raw`\mathbf u\times\mathbf v=(0,-2v_z,2v_y)`} />
          <Formula tex={String.raw`\mathbf n=(0,${num(n[1], 2)},${num(n[2], 2)})`} />
          <div className="lg-metrics">
            <Metric label="Distance to target" value={num(error, 3)} />
            <Metric label="Target normal" value="(0, −2, 3)" />
          </div>
          <Note kind={success ? 'success' : ''}>
            {success
              ? 'Now change only the x component. The normal stays fixed: the cross product cannot see the part of v parallel to u.'
              : 'Try the y and z components first. Watch how each changes a different component of the normal.'}
          </Note>
          <div className="lg-actions">
            <button
              onClick={() => {
                setV([0.6, 1.5, 1]);
                setRevealed(true);
              }}
            >
              Show one solution
            </button>
            <button
              onClick={() => {
                setV([0.6, 1.9, 0.3]);
                setRevealed(false);
              }}
            >
              Start again
            </button>
          </div>
          {revealed && (
            <p className="lg-caption">
              Match coordinates: −2v𝓏=−2 gives v𝓏=1, and 2vᵧ=3 gives vᵧ=1.5. The factor 2 comes from
              u=(2,0,0). Thus v=(0.6,1.5,1) works. Its x component never enters the output formula,
              so every permitted x component works too.
            </p>
          )}
        </aside>
        <Panel
          title="Make the rose normal meet the lavender target"
          note="Fixed vector u = (2, 0, 0)"
        >
          <Suspense fallback={<p className="lg-loading">Preparing the spatial model…</p>}>
            <Spatial kind="vectors" second={v} target={target} />
          </Suspense>
          <div className="lg-controls lg-two">
            <Range
              label="Vector component · y"
              value={v[1]}
              min={0.2}
              max={2.6}
              step={0.01}
              onChange={(y) => setV([v[0], y, v[2]])}
            />
            <Range
              label="Vector component · z"
              value={v[2]}
              min={-0.5}
              max={2}
              step={0.01}
              onChange={(z) => setV([v[0], v[1], z])}
            />
            <Range
              label="Vector component · x"
              value={v[0]}
              min={-0.8}
              max={1.4}
              step={0.02}
              onChange={(x) => setV([x, v[1], v[2]])}
            />
          </div>
        </Panel>
      </div>
      <div className="lg-two lg-layout lg-equal">
        <Panel title="Or drag v in its yz view" note="Amber: your vector tip · ring: target tip">
          <Plot
            bounds={b}
            label="Draggable yz components of v"
            xLabel="vᵧ"
            yLabel="v𝓏"
            onPoint={([y, z]) =>
              setV([v[0], Math.max(0.2, Math.round(y * 100) / 100), Math.round(z * 100) / 100])
            }
          >
            <Line a={[0, 0]} b={[v[1], v[2]]} bounds={b} />
            <Dot at={[1.5, 1]} bounds={b} color="#7270a7" r={10} />
            <Dot at={[v[1], v[2]]} bounds={b} color={C.amber} />
          </Plot>
        </Panel>
        <div className="lg-reading-single">
          <h2>Direction alone is not enough.</h2>
          <p>
            Doubling v doubles the normal’s length. This challenge asks for the entire vector, so
            merely making the arrows parallel does not solve it.
          </p>
          <p>
            The target coordinates make the inverse problem explicit: −2v𝓏 = −2 and 2vᵧ = 3. The
            unused x component explains why the solution is not unique.
          </p>
        </div>
      </div>
    </>
  );
}
