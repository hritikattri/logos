import { lazy, Suspense, useState } from 'react';
import { C, Dot, Formula, Line, Metric, Note, Panel, Plot, Range } from './shared';
import { num } from './math';
import { cross } from '../model';
import type { V3 } from '../model';
import type { Bounds } from './math';
const Spatial = lazy(() => import('../Spatial'));
const target: V3 = [0, -2, 3],
  b: Bounds = { x: [-0.2, 2.6], y: [-0.5, 2] };
export default function Inverse() {
  const [v, setV] = useState<V3>([0.6, 1.9, 0.3]),
    [revealed, setRevealed] = useState(false),
    n = cross([2, 0, 0], v),
    error = Math.hypot(...n.map((x, i) => x - target[i])),
    success = error < 0.035;
  return (
    <>
      <div className="nx-two nx-layout">
        <Panel
          title="Make the rose normal meet the lavender target"
          note="Fixed vector u = (2, 0, 0)"
        >
          <Suspense fallback={<p className="nx-loading">Preparing the spatial model…</p>}>
            <Spatial kind="vectors" second={v} target={target} />
          </Suspense>
          <div className="nx-controls nx-two">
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
        <aside className="nx-explain">
          <span className="nx-kicker">CONSTRUCT THE INPUT</span>
          <h2>
            {success ? 'You found a family of solutions.' : 'A target normal. An unknown vector.'}
          </h2>
          <p>
            The lavender arrow is the target. Change v until its cross product with u matches the
            target in both direction and length.
          </p>
          <Formula tex={String.raw`\mathbf u\times\mathbf v=(0,-2v_z,2v_y)`} />
          <Formula tex={String.raw`\mathbf n=(0,${num(n[1], 2)},${num(n[2], 2)})`} />
          <div className="nx-metrics">
            <Metric label="Distance to target" value={num(error, 3)} />
            <Metric label="Target normal" value="(0, −2, 3)" />
          </div>
          <Note kind={success ? 'success' : ''}>
            {success
              ? 'Now change only the x component. The normal stays fixed: the cross product cannot see the part of v parallel to u.'
              : 'Try the y and z components first. Watch how each changes a different component of the normal.'}
          </Note>
          <div className="nx-actions">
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
            <p className="nx-caption">
              One solution is v = (0.6, 1.5, 1). Every permitted x component gives the same target
              normal.
            </p>
          )}
        </aside>
      </div>
      <div className="nx-two nx-layout nx-equal">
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
        <div className="nx-reading-single">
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
